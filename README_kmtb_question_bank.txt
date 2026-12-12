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
- Deploy the repository's firestore.rules. Theory questions are stored in the `theoryQuestions` collection using each question ID as its document ID; batch metadata is stored in `theoryQuestionBanks`.
- Configure the Firebase web app settings for the site and set the server-side `FIREBASE_SERVICE_ACCOUNT_JSON` environment variable from a Firebase service account with Firestore access. Never expose this service-account credential through a `VITE_` variable.
- From the repository root, run `npm run seed:theory` to import or update this JSON batch. Rerunning the command safely updates the documents with matching question IDs.
- The site reads the question bank from Firestore. Progress and saved in-progress mock examinations are kept in the learner's browser localStorage and do not require an account.
- Firestore question documents are publicly readable for the practice experience, including their correct-option fields. The interface hides answers until submission, but a technically skilled visitor can inspect the client-readable data and saved mock session; do not treat these answers as confidential exam material. Protecting answer keys from clients would require server-side question delivery and grading.
