import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { afterEach, test } from 'node:test';
import {
  assertUserAccountActive,
  getFirebaseAdmin
} from '../api/_lib/firebaseAdmin.js';

const originalFetch = globalThis.fetch;
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' }
});
process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
  type: 'service_account',
  project_id: 'test-project',
  client_email: 'test-service-account@example.iam.gserviceaccount.com',
  private_key: privateKey
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

async function runAuthAction(action) {
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url) === 'https://oauth2.googleapis.com/token') {
      return new Response(
        JSON.stringify({ access_token: 'test-access-token', expires_in: 3600 }),
        { status: 200 }
      );
    }
    return new Response('{}', { status: 200 });
  };

  const { manageAuthUser } = getFirebaseAdmin();
  await manageAuthUser('learner-uid', action);
  return requests;
}

test('disabling a learner uses Firebase Auth admin API and scope', async () => {
  const requests = await runAuthAction('disable');
  const oauthRequest = requests.find(
    (request) => request.url === 'https://oauth2.googleapis.com/token'
  );
  const assertion = new URLSearchParams(oauthRequest.options.body).get('assertion');
  const claims = JSON.parse(
    Buffer.from(assertion.split('.')[1], 'base64url').toString('utf8')
  );
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/identitytoolkit');

  const authRequest = requests.find((request) => request.url.includes('accounts:update'));
  assert.equal(authRequest.options.method, 'POST');
  assert.deepEqual(JSON.parse(authRequest.options.body), {
    localId: 'learner-uid',
    disableUser: true
  });
});

test('re-enabling and deleting use the corresponding Firebase Auth operations', async () => {
  const enableRequests = await runAuthAction('enable');
  const enableRequest = enableRequests.find((request) =>
    request.url.includes('accounts:update')
  );
  assert.deepEqual(JSON.parse(enableRequest.options.body), {
    localId: 'learner-uid',
    disableUser: false
  });

  const deleteRequests = await runAuthAction('delete');
  const deleteRequest = deleteRequests.find((request) =>
    request.url.includes('accounts:delete')
  );
  assert.deepEqual(JSON.parse(deleteRequest.options.body), {
    localId: 'learner-uid'
  });
});

test('disabled and deleted accounts are rejected by server-side checks', async () => {
  const activeDb = {
    async getDoc(collection) {
      return collection === 'users'
        ? { exists: true, data: { accountDisabled: false } }
        : { exists: false, data: null };
    }
  };
  await assertUserAccountActive(activeDb, 'learner-uid');

  const disabledDb = {
    async getDoc(collection) {
      return collection === 'users'
        ? { exists: true, data: { accountDisabled: true } }
        : { exists: false, data: null };
    }
  };
  await assert.rejects(
    assertUserAccountActive(disabledDb, 'learner-uid'),
    (error) => error.statusCode === 403
  );

  const deletedDb = {
    async getDoc(collection) {
      return collection === 'deleted_accounts'
        ? { exists: true, data: { deletedAt: 'test' } }
        : { exists: false, data: null };
    }
  };
  await assert.rejects(
    assertUserAccountActive(deletedDb, 'learner-uid'),
    (error) => error.statusCode === 403
  );
});
