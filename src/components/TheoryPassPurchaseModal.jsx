import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock3, Loader2, Lock, RefreshCw, Smartphone, X } from 'lucide-react';
import {
  initiateMpesaStkPush,
  queryMpesaPaymentStatus,
  subscribeToPaymentStatus,
  THEORY_PASS_DURATION_DAYS
} from '../services/userService';

export default function TheoryPassPurchaseModal({
  user,
  priceKes,
  onClose,
  onPaymentComplete
}) {
  const [phone, setPhone] = useState('');
  const [phase, setPhase] = useState('form');
  const [checkoutRequestId, setCheckoutRequestId] = useState('');
  const [environment, setEnvironment] = useState('sandbox');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const completionHandled = useRef(false);

  const applyPaymentStatus = useCallback((record) => {
    if (!record) return;
    if (record.environment) setEnvironment(record.environment);
    if (record.status === 'COMPLETED' && record.fulfilled) {
      setPhase('completed');
      setMessage(record.resultDesc || 'Payment confirmed. Your theory pass is active.');
      setError('');
      if (!completionHandled.current) {
        completionHandled.current = true;
        onPaymentComplete();
      }
    } else if (record.status === 'FAILED' || record.status === 'CANCELLED') {
      setPhase('form');
      setError(record.resultDesc || 'Payment was not completed. You can try again.');
    } else if (Number(record.resultCode) === 4999) {
      setPhase('pending');
      setMessage(record.resultDesc || 'M-Pesa is still processing the payment.');
    }
  }, [onPaymentComplete]);

  useEffect(() => {
    if (!checkoutRequestId || !['pending', 'completed'].includes(phase)) return undefined;
    return subscribeToPaymentStatus(
      checkoutRequestId,
      applyPaymentStatus,
      (listenerError) => {
        console.warn('Theory pass payment listener warning:', listenerError);
      }
    );
  }, [checkoutRequestId, phase, applyPaymentStatus]);

  const checkPayment = useCallback(async () => {
    if (!checkoutRequestId || checking) return;
    setChecking(true);
    try {
      const result = await queryMpesaPaymentStatus(checkoutRequestId);
      applyPaymentStatus(result);
      if (result.stillProcessing) {
        setMessage('Still waiting for your M-Pesa confirmation.');
      }
    } catch (requestError) {
      setError(requestError.message || 'Could not refresh the M-Pesa status.');
    } finally {
      setChecking(false);
    }
  }, [checkoutRequestId, checking, applyPaymentStatus]);

  useEffect(() => {
    if (phase !== 'pending' || !checkoutRequestId) return undefined;
    const timerId = window.setInterval(checkPayment, 12000);
    return () => window.clearInterval(timerId);
  }, [phase, checkoutRequestId, checkPayment]);

  const startPayment = async (event) => {
    event.preventDefault();
    const cleaned = phone.replace(/[\s\-()+]/g, '');
    if (!/^(254|0)?(7|1)\d{8}$/.test(cleaned)) {
      setError('Enter a valid Kenyan Safaricom number (e.g. 0712345678).');
      return;
    }
    setError('');
    setMessage('Sending an M-Pesa payment request to your phone...');
    setPhase('submitting');
    try {
      const result = await initiateMpesaStkPush({
        plan: 'theory90',
        phoneNumber: phone
      });
      setCheckoutRequestId(result.checkoutRequestId);
      setEnvironment(result.environment || 'sandbox');
      setMessage(result.customerMessage || 'Enter your M-Pesa PIN to complete payment.');
      setPhase('pending');
    } catch (requestError) {
      setPhase('form');
      setError(requestError.message || 'Could not start the M-Pesa payment.');
    }
  };

  const busy = phase === 'submitting' || phase === 'pending';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="theory-pass-title"
        className="flex max-h-[92dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl border border-emerald-500/40 bg-slate-900 p-5 text-slate-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-300">
              {phase === 'completed' ? (
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Lock className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">
                Theory-only Pass
              </p>
              <h2 id="theory-pass-title" className="text-base font-black text-white">
                Full question bank · {THEORY_PASS_DURATION_DAYS} days
              </h2>
            </div>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment dialog"
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <p className="text-sm text-slate-300">
            Get the full theory bank and timed mock examinations for 90 days. The Full Driving
            Class Pass also includes theory practice alongside MTB challenges and instructor demos.
          </p>
          <p className="mt-3 text-2xl font-black text-emerald-300">KES {priceKes}</p>
          <p className="mt-1 text-xs text-slate-400">
            Signed in as {user?.email || 'your Google account'}
          </p>
        </div>

        {phase === 'completed' ? (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200" role="status">
            <CheckCircle2 className="mb-2 h-5 w-5" aria-hidden="true" />
            <p className="font-bold">Payment confirmed.</p>
            <p className="mt-1">{message}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400"
            >
              Continue to questions
            </button>
          </div>
        ) : phase === 'pending' ? (
          <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-emerald-300" aria-hidden="true" />
            <p className="flex items-center justify-center gap-2 text-sm font-bold text-white">
              <Smartphone className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Check your phone {environment === 'sandbox' ? '(Sandbox)' : ''}
            </p>
            <p className="text-xs leading-relaxed text-slate-300">{message}</p>
            <button
              type="button"
              onClick={checkPayment}
              disabled={checking}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
              {checking ? 'Checking…' : 'I paid — check status'}
            </button>
          </div>
        ) : (
          <form onSubmit={startPayment} className="space-y-3">
            <label htmlFor="theory-pass-phone" className="block text-xs font-bold text-slate-300">
              Safaricom phone number
            </label>
            <input
              id="theory-pass-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0712345678"
              disabled={phase === 'submitting'}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            {error && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="text-xs text-slate-400" role="status">{message}</p>
            )}
            <button
              type="submit"
              disabled={phase === 'submitting'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              {phase === 'submitting' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Clock3 className="h-4 w-4" aria-hidden="true" />
              )}
              {phase === 'submitting' ? 'Starting secure payment…' : `Pay KES ${priceKes} with M-Pesa`}
            </button>
            <p className="text-center text-[11px] leading-relaxed text-slate-500">
              Access is added to your signed-in account after M-Pesa confirms payment.
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
