import React from 'react';
import GuideLayout from './GuideLayout';

export default function PrivacyPolicyPage() {
  return (
    <GuideLayout
      currentPath="/privacy-policy"
      breadcrumbLabel="Privacy Policy"
      title="Privacy Policy"
      subtitle="Effective Date: December 3, 2026 - How Kenya Model Town Board collects, uses, stores, and protects your personal data under Kenya's Data Protection Act, 2019."
    >
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">1. Who We Are</h2>
        <p className="text-slate-300">
          Kenya Model Town Board (<strong>https://kenyamodeltown.co.ke</strong>) is an independent
          driving study simulator and educational website operated by <strong>John Njenga</strong>{' '}
          (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;). For privacy questions or data
          requests, contact us at{' '}
          <a
            href="mailto:support@kenyamodeltown.co.ke"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            support@kenyamodeltown.co.ke
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. Personal Data We Collect</h2>
        <p className="text-slate-300">
          You can use the 10 built-in simulator challenges, Instructor Sandbox, and study guides
          without signing in. We only collect personal data when you sign in with Google or make an
          M-Pesa payment:
        </p>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Google Sign-In Account Data:</strong> When you sign in with Google, Firebase
            Authentication shares your Firebase user ID (<code>uid</code>), email address, display
            name, and Google profile photo URL.
          </li>
          <li>
            <strong>Learning &amp; Access Records:</strong> When signed in, we store your completed
            challenge IDs, attempt and pass counts, unlocked custom challenge IDs, 90-day pass
            expiry timestamp, standalone Theory Practice Pass expiry timestamp, welcome email delivery status,
            and timestamps of account creation and last activity. Theory practice answers and mock
            history are stored in your browser&apos;s local storage and are not synced to your
            account.
          </li>
          <li>
            <strong>M-Pesa Payment Data:</strong> When you pay via Safaricom M-Pesa STK Push, we
            collect your Safaricom phone number, the plan or challenge selected, and the KES amount,
            and we store transaction records including Safaricom&apos;s{' '}
            <code>CheckoutRequestID</code>, <code>MpesaReceiptNumber</code>, transaction date, and
            payment status and transactional email delivery status.
          </li>
          <li>
            <strong>Transactional Emails:</strong> We use your account email address and display
            name to send account welcome messages and M-Pesa payment confirmations or final failure
            notices. These are service messages, not marketing emails.
          </li>
          <li>
            <strong>Browser Storage:</strong> Our own application code does not set advertising
            cookies or run third-party analytics (such as Google Analytics). However, the Firebase
            Authentication SDK uses browser storage (<code>indexedDB</code> /{' '}
            <code>localStorage</code>) to keep you signed in.
          </li>
          <li>
            <strong>Server &amp; Hosting Logs:</strong> Our hosting provider (Vercel) automatically
            processes standard web request data (such as IP address, browser user-agent, requested
            URL, and timestamps) and serverless function error logs.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Purpose and Lawful Basis</h2>
        <p className="text-slate-300">
          Under the <strong>Kenya Data Protection Act, 2019</strong>, we process your personal data
          only for clear purposes and on valid lawful bases:
        </p>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Providing your account &amp; saving progress (Consent &amp; Contract):</strong>{' '}
            Authenticating you via Google Sign-In and syncing your completed challenges and unlocks.
          </li>
          <li>
            <strong>Processing M-Pesa payments (Performance of a Contract):</strong> Initiating STK
            Push prompts, verifying payment completion, and unlocking paid challenges, the 90-day
            Full Driving Class Pass (including theory practice), or the separate Theory-only Pass.
          </li>
          <li>
            <strong>Account and payment notifications (Performance of a Contract):</strong> Sending
            a welcome email after account creation and confirming the final status of M-Pesa
            transactions.
          </li>
          <li>
            <strong>Security &amp; fraud prevention (Legitimate Interests):</strong> Verifying
            Firebase authentication tokens, preventing duplicate or tampered payment callbacks, and
            keeping the site reliable.
          </li>
          <li>
            <strong>Tax, accounting &amp; dispute resolution (Legal Obligation):</strong> Keeping
            accurate M-Pesa payment and receipt records as required by Kenyan law.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          4. Third Parties &amp; Cross-Border Data Transfers
        </h2>
        <p className="text-slate-300">
          We do not sell or rent your personal data. We share data only with the service providers
          needed to run the site:
        </p>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Safaricom PLC (Kenya):</strong> Receives your M-Pesa phone number and payment
            amount to process M-Pesa STK Push transactions via the Daraja API.
          </li>
          <li>
            <strong>Google LLC (Firebase Authentication &amp; Cloud Firestore):</strong> Stores your
            sign-in profile, learning progress, and payment records on Google Cloud / Firebase
            servers located outside Kenya, protected under Google&apos;s security controls and
            international data-transfer safeguards.
          </li>
          <li>
            <strong>Vercel Inc.:</strong> Hosts the website and runs the M-Pesa API serverless
            functions across global edge and cloud regions outside Kenya.
          </li>
          <li>
            <strong>Resend Inc.:</strong> Processes your email address, display name, and relevant
            account or payment details to deliver transactional service emails.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">5. How Long We Keep Your Data</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Account &amp; learning progress:</strong> Kept while your account remains active
            or until it is deleted. A minimal account-deletion marker is retained to prevent a
            deleted account from being recreated by a still-valid sign-in session.
          </li>
          <li>
            <strong>M-Pesa payment records:</strong> Kept for <strong>7 years</strong> from the
            transaction date to meet Kenyan tax, accounting, and dispute-resolution requirements.
          </li>
          <li>
            <strong>Hosting &amp; function logs:</strong> Retained according to Vercel&apos;s
            standard platform log retention period.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">6. Security Measures</h2>
        <p className="text-slate-300">
          All traffic uses HTTPS encryption in transit. M-Pesa API endpoints verify your Firebase
          ID token, look up prices on the server rather than trusting browser values, and validate
          Safaricom callbacks with server-side nonces and secret checks. Firestore security rules
          restrict profile and payment reads to the account owner and site administrator, expose
          only free preview questions to public Firestore reads, and require server-side pass
          verification to retrieve the full theory bank. Direct client writes to payment and
          internal verification collections are blocked. No online system is 100% immune to risk, so
          please keep your Google account secure.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">7. Your Rights Under Kenyan Law</h2>
        <p className="text-slate-300">
          Under Kenya&apos;s Data Protection Act, 2019, you have the right to:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-slate-300">
          <li>Be informed about how your personal data is used.</li>
          <li>Request access to the personal data we hold about you.</li>
          <li>Request correction of inaccurate or incomplete data.</li>
          <li>Request deletion of your account data (subject to legal retention duties for payment records).</li>
          <li>Object to or restrict certain processing, or withdraw consent at any time.</li>
          <li>Request your data in a portable format where applicable.</li>
        </ul>
        <p className="text-slate-300">
          To exercise any of these rights, email{' '}
          <a
            href="mailto:support@kenyamodeltown.co.ke"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            support@kenyamodeltown.co.ke
          </a>{' '}
          from the email address linked to your account. We will respond within the timelines set
          by the Data Protection Act, 2019.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">
          8. Complaints to the Office of the Data Protection Commissioner (ODPC)
        </h2>
        <p className="text-slate-300">
          If you are not satisfied with how we handle your personal data, you have the right to
          lodge a complaint with Kenya&apos;s{' '}
          <strong>Office of the Data Protection Commissioner (ODPC)</strong> via{' '}
          <a
            href="https://www.odpc.go.ke"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            https://www.odpc.go.ke
          </a>{' '}
          or <strong>info@odpc.go.ke</strong>.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">9. Children&apos;s Data</h2>
        <p className="text-slate-300">
          This service is intended for learners aged <strong>18 years and older</strong> (or{' '}
          <strong>16+</strong> with parent or guardian consent). We do not knowingly collect
          personal data from children under 16 without guardian consent. If you believe a child has
          provided personal data without consent, email{' '}
          <a
            href="mailto:support@kenyamodeltown.co.ke"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            support@kenyamodeltown.co.ke
          </a>{' '}
          so we can remove it.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">10. Changes to This Policy</h2>
        <p className="text-slate-300">
          We may update this Privacy Policy when our features or legal obligations change. The
          updated effective date will always appear at the top of this page.
        </p>
      </section>
    </GuideLayout>
  );
}
