# Study with Jade ୨ৎ

Responsive English learning platform. Retro editorial bento design; **TOEIC** is the active collection. General English, IELTS and Communication are placeholders for future development.

## Live stack

- Frontend: static HTML, CSS and JavaScript (no build step)
- Hosting: Cloudflare Pages
- Authentication/database: Supabase project `study-with-jade`
- Source: GitHub repository `khanhngocvt0209/study-with-jade`

## Deploy to Cloudflare Pages

In Cloudflare **Workers & Pages → Create application**, select the legacy **Continue to Pages** link (if shown), then **Connect to Git**. Choose the `study-with-jade` repository and branch `main`.

Build framework: **None**. Build command: **leave blank**. Build output directory: **/** (repository root). Deploy. Subsequent commits to `main` will automatically trigger builds.

If Cloudflare offers a Workers repository-based workflow instead, switch to the Pages workflow. These are different deployment targets.

## Supabase authentication

The browser uses a **publishable** Supabase key (safe to publish only when RLS is correctly enabled). Never put a service-role/secret key or database password in this repository.

Supabase Auth → URL Configuration:
- Set **Site URL** to the actual Cloudflare Pages deployment URL after deploy.
- Add that exact URL to **Redirect URLs**.
- Email/password signup and email confirmations can be configured in Auth → Providers → Email.

**IMPORTANT:** New users become `student` by default. A trusted database administrator must grant the teacher role **manually** to the verified teacher's authenticated user ID. Do not add self-service teacher role selection.

For example, run in the Supabase SQL Editor only after confirming the target account:
```sql
update public.profiles
set role = 'teacher'
where id = 'REPLACE_WITH_VERIFIED_TEACHER_AUTH_USER_UUID';
```

## Database

Migration `jade_v1_secure_learning_schema` has been applied to the connected Supabase project. Tables include profiles, lessons, lesson assignments, knowledge items, test records, mistake records, study logs and learning reports.

All exposed public tables use Row Level Security:
- Students can only view their own test records, notes and assigned published lessons.
- Teachers can view and manage records after being explicitly verified and assigned.
- Study logs can be created only by their owner (or teacher).
- No historical student data or answer keys are hard-coded in the frontend.

## Current scope

- Responsive landing page and TOEIC bento navigation
- Supabase email/password authentication
- Private student dashboard with verified records only
- Lessons, vocabulary, review queue, tests, mistakes, growth journal
- Study logging and teacher-aware UI

**Not yet implemented:** actual TOEIC question engine, scoring via backend, detailed lesson content import, complete historical records of the student, teacher editing interface, automated 7-lesson/monthly reports. They require further development and validation. The visual dashboard must not be mistaken for full functionality.

## Security and quality

- Do not copy private student records into a public GitHub repository.
- Never disable RLS to fix authorization errors.
- Verify student A cannot read student B's records before real-data import.
- Use a teacher account to import data only after verifying the account has the correct role.
- Check mobile/desktop browsers and audio before opening real TOEIC assessments.

## Color palette

Pink `#F8D5DF` · Yellow `#FCF8C5` · Lime `#D3E5A3` · Green `#ABD79E` · Blue `#B7D9F0` · Ice `#C8EEF1`.

## Update: personalized targets and Teacher Center (Dec 2026)

- TOEIC goals are not preassigned. Each authenticated account chooses a goal in **My Profile**; the database enforces values from 10 to 990 in steps of five.
- Teacher Center appears only for verified teacher accounts. It includes pending student roster, test record input, lesson creation, lesson assignment and registered-student linking.
- Existing Mai Tra My historical roster: placement 570, eight provisional test records; each source is labeled unverified until original material is reviewed. No learner account has been linked yet; the target remains unset.
- A teacher can link a pending roster entry to a verified student's registered account, then transfer historical scores via a privileged server-side function. Verify the account holder before linking.
- Known limitations: full lesson content, question engine and audio still pending; no verified end-to-end browser tests yet. Security advisor flags optional leaked-password protection and the intentionally teacher-restricted history-sync RPC for review.

## Private TOEIC lessons and administrator student view

Teacher Center → select a roster entry → **View student as admin**. This is an administrator read-only inspection of the learner's progress; it does not impersonate the learner or obtain their password or session. The view contains historical assessments, recorded exercise errors, student study logs, assigned lessons, reports and specialized materials.

The private material form saves content to `private_learning_assets` with a single owner (pending student plus optional linked authenticated learner). A learner can query their own published, source-verified material only. RLS denies access to other learners. A teacher must verify original material and link the learner's account before publishing. Existing links cannot be reassigned automatically to prevent accidental exposure of historical records.

**My migration status:** one provisional roster entry with placement 570; eight legacy assessment scores; two unpublished source-check drafts containing only learning index and diagnostics, not complete exams. Full original exercise/test content, audio and answer explanations have **not** yet been recovered from files. Do not claim old exercises are uploaded in full. Pending drafts cannot appear on another student's dashboard.

**Checks required before accepting real student use:** confirm Cloudflare's new deployment, verify Student A vs Student B authorization in browser, inspect teacher account profile and selected learner, and validate source content before publishing. Supabase security advisor still reports leaked-password protection configuration and a teacher-guarded history-sync privileged RPC; review these before production-scale use.

## My-only Weekly TOEIC Review (42 questions)

The new **Weekly TOEIC Test** module is backed by Supabase, not public hard-coded question files. One draft assessment is assigned to the provisional roster entry `Mai Trà My`. It includes Part 3 (6 questions / 2 dialogues), Part 4 (18 / 6 talks), Part 5 (15) and Part 6 (3), based on the teacher-authored weekly review of Tactics Unit 11/18 and recent test errors. It is currently a **teacher-only draft**, not yet available to a learner without a verified linked account.

**Teacher preview:** Teacher Center → Mai Trà My → View student as admin → My personalised weekly tests → Preview 42-question test. The answer key is stored in the private database schema, accessed by teacher-only RPC. The user can inspect question text and play the recordings without submitting a learner attempt.

**Assign to My:** My registers with her own email, the teacher confirms the account and links it under Student roster. The system copies the target ID but **keeps the test in draft**. Teacher then explicitly publishes only this exam for the linked My account. Other users have no access through database RLS.

**Student use:** Sign in as linked learner → TOEIC → Weekly TOEIC Test → complete and submit. Browser Speech Synthesis at 0.8× is used for the eight new listening transcripts, with two listens per clip tracked per browser session, no seek control, and no deduction on playback failure. A voice test button reads an unrelated sample sentence. Review appears after submission, including correct answers, explanations and listening scripts. One scored attempt per linked student is saved server-side. Wrong answers are recorded for revision.

**Important limitations:** Speech Synthesis quality depends on available voices; browser-based limits can be reset by manipulating local storage and are not proctored. The client needs the narration text to synthesize audio, so technically adept users can inspect transcripts in browser developer tools even though the regular UI hides them before submission. For securely hidden listening transcripts and hard-enforced play limits, replace with server-generated audio and an authenticated playback endpoint later.

## Daily Study Journal / Monthly learning tracker

Students now have a **Daily Study Journal** tile in TOEIC. The form follows the teacher's shared Google Sheets tracker: date, goals, planned time, completed work, actual time, learning content, results, study reflections, expansion resources, check and notes. It has two statuses: Studied and Off. An Off day requires a reason; Studied requires lesson content, results and at least one photo/PDF of handwritten notes (front-end validation). The month selector shows Studied / Off / Missing / Upcoming, with totals for days and hours. Previously saved records can be edited by the student. Teacher feedback is visible on the student's day record.

Handwritten notes upload as **private** objects to the `jade-student-notes` Supabase Storage bucket (JPG, PNG, WebP, PDF; maximum 10 MiB per file; up to five per day in UI). The object prefix includes the authenticated student's UUID and study date. Bucket is non-public with RLS; teacher and owner can open a short-lived signed URL. Uploaded files are *not* copied into the public GitHub repo or Cloudflare deployment.

Teacher access: **Teacher Center → Student roster → View student as admin → Daily Study Journal**. Teacher sees complete learning/off records, attachments and can leave feedback, including monthly submitted/off/missing counts.

The journal is linked to authenticated **student accounts**. Mai Trà My's provisional profile is still unlinked, so her journal remains empty until registration and verified account linking. There is no fabricated history or sample submission.

**Limitations:** Browser UI validation requests at least one handwritten note, but a modified client or interrupted upload could leave a studied entry without a file, and the five-file limit is currently client-enforced. Real upload/download and responsive browser testing still require testing with an actual student account. Last CI run checks JavaScript syntax, not full browser/storage integration.

### Journal attachments (two categories)

The daily form provides separate upload inputs for **handwritten notes** (required for a Studied submission) and **worksheets/lesson materials** (optional). Files are differentiated in the `daily_study_attachments.attachment_kind` column. The same private Storage bucket and teacher-only access controls apply. Students must upload their own notes; no prefilled, copied or example files are stored as real submissions.

## Teacher-issued student accounts (December 2026)

Teacher Center → Create student profile (name + optional placement score) → **Issue account & send invitation** using the learner's verified email address. This sends a Supabase Auth invitation through a teacher-restricted Edge Function (`jade-invite-student`), links the invited student's Auth ID to their pending student profile, transfers eligible historical test records and keeps personal TOEIC assignments as drafts until the teacher publishes them. Teacher does **not** handle, view, or choose the learner's password.

The student opens the invitation email and signs in on Study with Jade, then chooses **My Profile → Set or change password** (minimum 8 characters). The learner sets their own TOEIC target independently. The former Sign up screen is removed from the frontend.

**Admin setup action required:** In Supabase Authentication → General Configuration, turn off **Allow new users to sign up** to block direct API signups, not merely hide the button. Under Authentication → URL Configuration, add the Cloudflare Workers production URL to the Site URL and Redirect URLs. Invites use the Supabase default mail service until custom SMTP is configured, which may have email rate limits.

Never put a service-role key in frontend JavaScript, GitHub source or browser. The invitation Edge Function reads it only from Supabase's server-side environment. Its endpoint requires an authenticated teacher role.

**Not yet verified:** end-to-end invitation delivery, invitation landing flow and new student password establishment (no student email has been provided; sending test invitations would create real accounts). Changes in GitHub are syntax-checked; Cloudflare and Supabase email configuration require confirmation.

## Current onboarding and page navigation (10 Dec 2026)

**This section supersedes the older teacher-only-registration instructions above.** Learners may **Sign up** with their own email/password, but remain **Pending** until a teacher verifies their identity and links the account to a specific student roster entry. After linkage, the account changes to **Approved**. Teachers may suspend/restore learner access and see verified student email and account status in **Teacher Center → Registered accounts & approvals**. The previous teacher-initiated email invitation method remains available for a student who has not registered.

For self-registration to work, Supabase Authentication must have **Allow new users to sign up** enabled. Client-side UI alone cannot override a provider-level disabled-signup setting. A direct API sign-up does not grant access to content until the teacher links and approves the account; database RLS enforces this.

### TOEIC subpages

Hash-based navigable subpages preserve URLs and browser Back:
- `#/home` — program collection
- `#/toeic` — TOEIC dashboard
- `#/toeic/profile` — own account and target
- `#/toeic/teacher` — teacher administration
- `#/toeic/journal` — student's Daily Study Journal (file upload + Off reasons)
- `#/toeic/weekly` — assigned weekly assessment
- `#/toeic/lessons`, `knowledge`, `review`, `skills`, `tests`, `mistakes`, `planner`, `reports`, `performance`, `private` — other dedicated TOEIC panels.

Teacher Center contains a read-only preview of the journal upload form, so the teacher can see where students submit handwritten notes and completed worksheets, even before an actual learner signs up. Real uploads still require an approved student account.

### Mai Tra My historical data imported

- **14 private source-index entries**: handwritten vocabulary sets, Tactics Listening Part 4 Units 11/18, Test A and Progress Test error analysis, original text of the **vocab baron 28-10.docx** and **adj adv 26-10.docx** worksheets, baseline overview and earlier Part 3 progress summary.
- **8 provisional historical test records** from previously reviewed learning summaries.
- **3 historical study days** from the October 16–18, 2026 tracker screenshot. These will populate the learner's private calendar when correctly linked; no imaginary Off entries are generated.
- **42-question specialized weekly test**, currently a teacher-only draft, awaiting explicit assignment.
- Four vocabulary-note groups and two Unit 11/18 notes, plus the two original DOCX texts, have been checked against the accessible source text/images. Error summaries and historical indexed reports retain the **awaiting_original** provenance marker until their complete original test sheets are recovered.

**Not uploaded as original binary attachments:** the eight photographed TOEIC notebook/workbook scans and the two DOCX files. Their transcribed/extracted content is stored privately as text and metadata. Student-submitted *new* scans are saved to private Supabase Storage. Do not claim all past photo/PDF binaries are attached to the student's portal.

### Quality status

RLS was checked by temporarily simulating a pending learner: pending learners saw zero specialized notes, weekly tests and daily entries. Teacher can inspect all 14 private archive entries and the historical tracker. JavaScript static CI passes. Cloudflare Workers site/browser tests, actual student enrollment, real upload and invitation emails still require end-to-end verification.

## Teacher-assigned tests, student file submissions, in-app notifications (December 2026)

A new **Assignments** page is available via the header and at `#/toeic/assignments`. The TOEIC dashboard also shows a **My Assignments** tile. Teacher Center has a direct **Upload test & assign to students** link.

**Teacher workflow**
1. Sign in to a verified teacher account; open Assignments or Teacher Center → Upload test & assign.
2. Enter title, instructions (can include the complete question text), optional due date, and attach PDF, Word DOCX or JPG/PNG/WEBP test files (up to 6 files, 20 MiB each).
3. Select one or more approved and verified student accounts. Click **Publish & notify students**.
4. Each selected account receives an independent assignment record with an unread timestamp. Teacher can review who opened/submitted work and view the student's files and written answers. Teacher can grade 0–100% and leave feedback.
5. This is the **file/response assignment system**: students respond in a text field and/or attach completed work. The pre-existing My-only 42-question interactive TOEIC quiz remains separate.

**Student workflow**
1. After sign-in and teacher approval, the header shows a compact **Assignments** icon with the number of newly assigned/unopened tasks. The count updates upon sign-in, when the window becomes active, and approximately every 60 seconds while the website is open.
2. Open the assigned question file(s), type answers or upload photos/PDF/DOCX of completed work, and submit.
3. After submission, view the saved answers, attached work, teacher grade and feedback.

Student daily submissions remain separately available at **Upload notes → Daily Study Journal** (`#/toeic/journal`), including date, study goal, self-assessment, compulsory handwritten notes for studied days, optional worksheet uploads and Off-day reasons. JPG, PNG, WEBP, PDF and DOCX uploads are supported. The **jade-student-notes** and **jade-assessments** buckets are private.

The notification is an **in-site badge and inbox**, not an email, SMS, browser push notification or background delivery when the site is closed. No external notification provider is connected yet. Task assignments cannot be accessed by learners who were not assigned or whose accounts are Pending/Suspended. All teacher test files and student answer files use short-lived private signed URLs.

**Validation:** Static GitHub checks cover the assignment module, and SQL transaction-only tests confirmed teacher task creation and that a student can see exactly their assigned task and related file metadata; simulated data was rolled back. A real student account is still needed to verify browser-based file upload/download and notification display in Cloudflare.

## Common TOEIC Learning Library (December 10, 2026)

The public-to-approved-learners curriculum is now separate from My's private 42-question weekly checkpoint. The checkpoint remains **teacher draft**, not assigned or published. Only the teacher can publish My's review.

**Real URL-addressable pages** (hash-router; each page replaces, rather than appends beneath, the TOEIC dashboard):
- `#/toeic/library` — four content collections
- `#/toeic/library/books` and `#/toeic/library/books/barrons|tactics|collins`
- `#/toeic/library/vocabulary` — five thematic decks with 40 Vietnamese/English flashcards
- `#/toeic/library/parts` and `#/toeic/library/parts/1` through `7`
- `#/toeic/library/grammar`
- `#/toeic/library/lesson/<slug>` — full-page micro-quiz with results saved per learner.
- `#/toeic/weekly` — individually assigned weekly test (separate/private)
- `#/toeic/assignments` — teacher-uploaded assignments and submissions.

Seeded **22 published micro-lessons with 71 new multiple-choice questions**: 7 by book (Barron's, Tactics, Collins), 7 by Part, 5 by vocabulary topic, and 3 grammar modules. These are **original derived practice prompts**, not copied textbook question banks. Imported curriculum metadata references books and topical material; the full books remain neither public nor redistributed. No third-party copyrighted audio or illustrations were uploaded.

**Technical security:** Data tables `toeic_library_modules`, `toeic_library_questions`, `toeic_library_attempts`, `toeic_topic_words` all have RLS. Original answer keys are not directly selectable by learners; `toeic_get_practice_questions` supplies only prompt/options/IDs. The `toeic_submit_practice` server-side RPC grades against protected answers, records an individual attempt for the signed-in approved learner, and returns feedback only after submission. Learners cannot insert arbitrary grades themselves. Teachers may inspect progress without counting their preview as a learner attempt.

**Current development status:** GitHub source and Supabase live database updated; static GitHub Action succeeds. Browser testing on the public Cloudflare Workers URL was unavailable from this environment, and whether Cloudflare automatically deployed the latest Git commit must be checked on its Deployments page. Do not represent the production deploy as verified.

## Personalized self-service TOEIC practice (December 10, 2026)

Learner entry: **TOEIC → Create My Practice** (URL `#/toeic/my-practice`), also linked directly from **Daily Study Journal**. Approved students can generate private revision sets based on three selections: **Vocabulary**, **Grammar**, or a chosen **TOEIC Part 1–7**. They can supply an optional focus term (e.g. Contracts, verb patterns), and choose 5, 10 or 15 questions.

The generator assembles already verified *original authored practice questions* from the common TOEIC question bank. It **does not claim to generate novel questions from arbitrary images**, and must not redistribute copyrighted textbook questions. Relevance is ranked using the authenticated student's own written daily study entries, unresolved teacher-coded mistake categories, published/verified text notes, and their wrong answers in prior personal practice sessions. An honest fallback message explains when the student has no study history or relevant matched items. Results, explanations, and history are visible in **My Performance** and **Teacher Center → View student as admin**. The student owns their results and other learners cannot inspect them.

The browser receives question text and options without the correct answer. PostgreSQL functions `toeic_create_personal_practice` and `toeic_submit_personal_practice` assemble selected question IDs and grade them inside the database with session/student ownership checks. Public `toeic_personal_practice_sessions` has RLS and only SELECT grants for authenticated users; no direct client INSERT/UPDATE of score columns. Students whose accounts are Pending cannot create or access personalized sets.

**Image/PDF limitation:** The daily journal supports image, PDF and DOCX upload, but automatic OCR/document understanding is not configured. These files become usable for matching after the learner types the key learned content in journal fields or the teacher transcribes/approves notes as text. Never imply files have been OCR-processed solely because they were uploaded.

**Validation:** Transaction-only SQL tests verified five-question generation, secure grading and rollback, personalization when written study notes are available, and blocking pending learners. GitHub Actions JS syntax checks pass. Real Cloudflare UI and production deployment still need external browser verification.
