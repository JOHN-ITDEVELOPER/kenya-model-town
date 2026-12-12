import React from 'react';
import GuideLayout from './GuideLayout';

export default function TermsPage() {
  return (
    <GuideLayout
      currentPath="/terms"
      breadcrumbLabel="Terms of Use"
      title="Terms of Use"
      subtitle="Effective Date: December 3, 2026 - Rules for using the Kenya Model Town Board simulator, study guides, and M-Pesa paid features."
    >
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">1. About the Service</h2>
        <p className="text-slate-300">
          Kenya Model Town Board (<strong>https://kenyamodeltown.co.ke</strong>) is operated by{' '}
          <strong>John Njenga</strong> (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;). By
          accessing or using this website, you agree to these Terms of Use and our{' '}
          <a
            href="/privacy-policy"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            Privacy Policy
          </a>
          . If you do not agree, please do not use the website.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">2. Eligibility</h2>
        <p className="text-slate-300">
          You must be at least <strong>18 years old</strong> (or <strong>16+</strong> with the
          permission of a parent or legal guardian) to create an account or make M-Pesa payments on
          this site.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">
          3. Educational Purpose, No NTSA Affiliation &amp; No Pass Guarantee
        </h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
              <strong>Educational Use Only:</strong> The simulator, theory questions, and study
              guides are independent revision tools designed to help learners practise driving
              concepts.
          </li>
          <li>
            <strong>No NTSA Affiliation:</strong> This website is independent and is{' '}
            <strong>not affiliated with, endorsed by, or an official service of</strong> the
            National Transport and Safety Authority (NTSA) or any government agency.
          </li>
          <li>
            <strong>No Guarantee of Passing:</strong> Practicing on this site does not guarantee
            that you will pass any driving school assessment or official practical driving test.
            Always confirm current road rules with a licensed driving instructor and the official
            Kenya Highway Code.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">4. Payments, Pricing &amp; Refunds</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Free &amp; Paid Content:</strong> The 10 built-in simulator challenges (Q1–Q10),
            Instructor Sandbox, study guides, and the available theory-question preview are free to
            use. Optional custom challenges may be unlocked individually at the displayed KES price,
            or with the <strong>90-day Full Driving Class Pass</strong> (default <strong>KES 300</strong>,
            or the current checkout price). This full pass includes paid custom challenges,
            instructor demos, and the complete NTSA theory question bank. Learners who only want
            theory access may buy the separate <strong>90-day Theory Practice Pass</strong> at the
            price shown at checkout; it does not unlock paid MTB challenges.
          </li>
          <li>
            <strong>M-Pesa Checkout:</strong> Payments are processed in Kenyan Shillings (KES) via
            Safaricom M-Pesa STK Push while signed in with Google.
          </li>
          <li>
            <strong>Refund Policy:</strong> Because digital access is unlocked immediately upon
            confirmation, payments are generally <strong>non-refundable</strong> once access is
            granted. However, if you experience a verified duplicate M-Pesa charge or a confirmed
            technical failure where your unlock or pass was not activated, contact{' '}
            <a
              href="mailto:support@kenyamodeltown.co.ke"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              support@kenyamodeltown.co.ke
            </a>{' '}
            with your M-Pesa receipt number and account email for review.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">5. Acceptable Use</h2>
        <p className="text-slate-300">You agree not to:</p>
        <ul className="list-disc list-inside space-y-1.5 text-slate-300">
          <li>Attempt to bypass payment checks, access controls, or authentication.</li>
          <li>Scrape, copy, overload, or disrupt the website or its API endpoints.</li>
          <li>Use the service for any unlawful purpose.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">6. Intellectual Property</h2>
        <p className="text-slate-300">
          All website code, simulator logic, board graphics, custom challenges, and written guides
          are owned by <strong>John Njenga</strong> (unless otherwise noted) and are licensed to you
          for personal, non-commercial study use only. You may not republish or resell them without
          permission.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">7. Limitation of Liability</h2>
        <p className="text-slate-300">
          The website is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis.
          To the fullest extent permitted by Kenyan law, we are not liable for any indirect,
          incidental, or consequential damages arising from your use of the simulator, temporary
          downtime, or driving test outcomes. Nothing in these terms limits liability where it
          cannot legally be limited under Kenyan law.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">8. Changes &amp; Governing Law</h2>
        <p className="text-slate-300">
          We may update these Terms of Use from time to time by posting a revised version with a
          new effective date. These Terms are governed by and construed in accordance with the{' '}
          <strong>laws of the Republic of Kenya</strong>, and any disputes shall be subject to the
          jurisdiction of Kenyan courts.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-white">9. Contact</h2>
        <p className="text-slate-300">
          For support, refund inquiries, or questions about these Terms, email{' '}
          <a
            href="mailto:support@kenyamodeltown.co.ke"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            support@kenyamodeltown.co.ke
          </a>
          .
        </p>
      </section>
    </GuideLayout>
  );
}
