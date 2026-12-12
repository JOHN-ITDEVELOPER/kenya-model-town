KENYA MODEL TOWN BOARD – NTSA THEORY PRACTICE QUESTION BANK
Batch: KMTB-NTSA-001
Created: 12 December 2026

CONTENTS
- kmtb_ntsa_question_bank_batch_001.json: structured question bank with metadata and source list.
- kmtb_ntsa_question_bank_batch_001.csv: flat import/editing format.

FORMAT
- 200 original English single-select questions.
- Each question has four options (A-D), exactly one correct option, an explanation, category, difficulty, and source reference.
- Suggested mock examination length: 30 questions, sampled randomly from the bank.

IMPORTANT
These are independently authored practice questions, not official NTSA examination questions, leaked questions, or a guarantee of what a test centre will ask. The bank is intended for learning and practice.

SOURCE NOTES
1. Kenya Learner Driver Handbook, compiled by NTSA, 2016. The linked copy is hosted by a third-party driving-school resource. It provides foundational driver-training guidance; some operational details should be cross-checked against current NTSA instructions and vehicle-manufacturer guidance.
2. Kenya Ministry road-sign design manual, Part 5(a), 2009 draft. Use it as a reference for sign families and interpretation; it is an older draft manual.
3. Kenya road-markings manual, Part I. The retrieved manual is labelled proposed; road markings in the current road environment and current regulations should take precedence.
4. Traffic Act, Cap. 403, Kenya Law consolidation as at 31 December 2022. The source document itself warns that it is not the latest available version. Any legal questions in this batch should be checked against later amendments before publication.

EDITORIAL REVIEW BEFORE PUBLICATION
- Confirm current statutory text and any 2026 rules before presenting a question as a statement of law.
- Have a qualified Kenyan driving instructor review question wording, lane scenarios and explanations.
- Add images for visual road-sign questions only where the image accurately matches the Kenyan sign design.
- Keep the answer key and explanation hidden until a learner submits an answer if you want exam-like practice.
- For a 30-question mock, randomly sample 30 distinct questions and ideally balance categories and difficulty.

FIREBASE QUESTION BANK SETUP
- Deploy the repository's Firestore rules and indexes with `firebase deploy --only firestore:rules,firestore:indexes --project YOUR_FIREBASE_PROJECT_ID`. Theory questions are stored in the `theoryQuestions` collection using each question ID as its document ID; batch metadata is stored in `theoryQuestionBanks`.
- Configure the Firebase web app settings for the site and set the server-side `FIREBASE_SERVICE_ACCOUNT_JSON` environment variable from a Firebase service account with Firestore access. Never expose this service-account credential through a `VITE_` variable.
- The 90-day Full Driving Class Pass includes the complete question bank. Set a Theory Pass price in the Admin Dashboard only if you also want to sell theory-only access; KES 0 disables that standalone option. The initial free preview selects up to 20 questions spread across categories.
- For the initial setup, run `npm run seed:theory` from the repository root to import the supplied batch. After that, administrators can upload each new JSON batch from the Admin Dashboard using **Upload Theory Question Batch**; no codebase or command-line access is needed for routine additions.
- Keep the existing JSON shape: include a unique `batch_id`, `bank_name`, and `questions` array. Question IDs must be unique across batches, and each upload can contain up to 499 questions. New questions are active but are not free previews. Re-uploading the same batch updates matching questions while preserving its existing preview flags; questions omitted from a re-upload are left active and are not deleted.
- Dashboard uploads require the signed-in administrator and the deployed `/api/theory/import` server endpoint with Firebase Admin credentials configured. The command-line seeder remains available for initial setup and maintenance.
- The site reads the question bank from Firestore. Progress and saved in-progress mock examinations are kept in the learner's browser localStorage and do not require an account.
- Only active preview questions are readable by website clients. Full-bank questions are delivered by the server only after the learner signs in and an active Full Driving Class Pass or standalone Theory Practice Pass is verified. Once questions are delivered to an entitled learner's browser, they can still be inspected; this is access control, not DRM.
- After changing Firestore rules and indexes, deploy them before seeding. To enable payments, deploy the API changes and configure Firebase Admin and Daraja production settings. Set the Full Driving Class Pass price, and optionally a separate Theory Practice Pass price, in the Admin Dashboard; then verify checkout in the appropriate Daraja environment.
