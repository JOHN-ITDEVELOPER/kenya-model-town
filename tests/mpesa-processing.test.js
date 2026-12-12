import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { queryStkPushStatus } from '../api/_lib/daraja.js';
import { fulfillPaymentTransaction } from '../api/_lib/fulfillPayment.js';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockDarajaResponses(statusResult) {
  const responses = [
    { access_token: 'test-token' },
    statusResult
  ];
  globalThis.fetch = async () =>
    new Response(JSON.stringify(responses.shift()), { status: 200 });
}

const darajaConfig = {
  baseUrl: 'https://sandbox.example',
  consumerKey: 'test-key',
  consumerSecret: 'test-secret',
  shortCode: '123',
  passkey: 'test-passkey',
  env: 'sandbox'
};

test('Daraja result code 4999 stays pending', async () => {
  mockDarajaResponses({
    ResultCode: '4999',
    ResultDesc: 'The transaction is still under processing'
  });

  const result = await queryStkPushStatus({
    cfg: darajaConfig,
    checkoutRequestId: 'checkout-test'
  });

  assert.equal(result.stillProcessing, true);
  assert.equal(result.resultCode, 4999);
});

test('confirmed success recovers a FAILED payment with result code 4999', async () => {
  const writes = [];
  const payment = {
    uid: 'user-test',
    plan: 'single',
    challengeId: 'challenge-test',
    amount: 100,
    status: 'FAILED',
    resultCode: 4999,
    fulfilled: false,
    emailNotificationStatus: 'SKIPPED'
  };
  const adminDb = {
    docName: (collection, id) => `${collection}/${id}`,
    async getDoc(collection) {
      if (collection === 'payments') {
        return { exists: true, data: payment, updateTime: 'payment-version' };
      }
      return { exists: false, data: null, updateTime: null };
    },
    async commitWrites(batch) {
      writes.push(...batch);
    }
  };

  const result = await fulfillPaymentTransaction(adminDb, {
    checkoutRequestId: 'checkout-test',
    resultCode: 0,
    mpesaReceiptNumber: 'TEST123'
  });

  assert.equal(result.status, 'COMPLETED');
  const paymentUpdate = writes.find(
    (write) => write.update?.name === 'payments/checkout-test'
  );
  assert.equal(paymentUpdate.update.fields.status.stringValue, 'COMPLETED');
  assert.equal(paymentUpdate.update.fields.fulfilled.booleanValue, true);
  assert.equal(
    paymentUpdate.update.fields.mpesaReceiptNumber.stringValue,
    'TEST123'
  );
  assert.ok(writes.some((write) => write.update?.name === 'users/user-test'));
});

test('ordinary FAILED payments remain terminal', async () => {
  const writes = [];
  const adminDb = {
    docName: (collection, id) => `${collection}/${id}`,
    async getDoc() {
      return {
        exists: true,
        data: {
          status: 'FAILED',
          resultCode: 1,
          fulfilled: false,
          emailNotificationStatus: 'SENT'
        },
        updateTime: 'payment-version'
      };
    },
    async commitWrites(batch) {
      writes.push(...batch);
    }
  };

  const result = await fulfillPaymentTransaction(adminDb, {
    checkoutRequestId: 'checkout-terminal',
    resultCode: 0
  });

  assert.equal(result.status, 'FAILED');
  assert.equal(writes.length, 0);
});

test('theory pass payments extend theory entitlement without changing MTB pass expiry', async () => {
  const writes = [];
  const currentExpiry = Date.now() + 10 * 24 * 60 * 60 * 1000;
  const adminDb = {
    docName: (collection, id) => `${collection}/${id}`,
    async getDoc(collection) {
      if (collection === 'payments') {
        return {
          exists: true,
          data: {
            uid: 'theory-user',
            plan: 'theory90',
            amount: 250,
            status: 'PENDING',
            fulfilled: false,
            emailNotificationStatus: 'SKIPPED'
          },
          updateTime: 'payment-version'
        };
      }
      if (collection === 'users') {
        return {
          exists: true,
          data: { theoryPassExpiresAt: new Date(currentExpiry).toISOString() },
          updateTime: 'user-version'
        };
      }
      return { exists: false, data: null, updateTime: null };
    },
    async commitWrites(batch) {
      writes.push(...batch);
    }
  };

  const result = await fulfillPaymentTransaction(adminDb, {
    checkoutRequestId: 'theory-checkout',
    resultCode: 0,
    mpesaReceiptNumber: 'THEORY123'
  });

  assert.equal(result.status, 'COMPLETED');
  const userWrite = writes.find((write) => write.update?.name === 'users/theory-user');
  const theoryExpiry = Date.parse(userWrite.update.fields.theoryPassExpiresAt.timestampValue);
  assert.ok(theoryExpiry >= currentExpiry + 89 * 24 * 60 * 60 * 1000);
  assert.equal(userWrite.update.fields.passExpiresAt, undefined);
});
