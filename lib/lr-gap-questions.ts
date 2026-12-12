// First-party original National-MDCAT Logical Reasoning additions — Batch t5-batch1-gaps (3 MCQs).
//
// Top-ups to the thinnest own-supply LR themes using the verbatim NUMS-2026 official TOS §6
// National-MDCAT theme titles (pp. 31–32): LR-01 Critical Thinking (+2) and LR-05 Course of
// Action (+1). With existing bank2 items (LR-01: B, D; LR-05: B), unit totals reach 1A/1B/1C/1D
// in LR-01 and 1B/1C in LR-05. Logical Reasoning belongs to National MDCAT only — never NUMS
// Paper-I. PMDC-2025 verbatim 5.x PDF headings remain untranscribed (registry: review/medium).
// Original MED Prep scenarios; no past-paper tag or third-party text.

import type { ResourceQuestion } from "./mdcat.ts";

export const LR_GAP_QUESTIONS: ResourceQuestion[] = [
  // ── LR-01 · Critical Thinking ──────────────────────────────────
  {
    key: 'lr-b1-t01-01',
    subject: 'Logical Reasoning',
    topic: 'Critical Thinking',
    question_text: 'Statement: A district health office replaced paper inter-clinic referral slips with an SMS reference code sent to the patient\'s phone, predicting that fewer referrals will now be lost before the receiving clinic visit. Which assumption is most necessary for that prediction?',
    option_a: 'Referred patients can reliably receive or access the SMS code when they attend the receiving clinic',
    option_b: 'Every referred patient personally owns a smartphone with an active mobile-data plan',
    option_c: 'Printing paper slips was the single largest item in the hospital\'s total budget',
    option_d: 'Clinic doctors enjoy typing messages more than completing referral forms',
    correct_answer: 'A',
    explanation: 'Negate A: if patients cannot receive or access the code at the receiving clinic, referrals can still be lost and the prediction collapses. Smartphone data ownership (B), print-budget rank (C) and staff preference (D) are not required for SMS referral tracking to work.',
    difficulty: 'medium',
    source: 'PMDC 2025 Exam Style (MED Prep original)',
  },
  // ── LR-01 · Critical Thinking ──────────────────────────────────
  {
    key: 'lr-b1-t01-02',
    subject: 'Logical Reasoning',
    topic: 'Critical Thinking',
    question_text: 'All applicants shortlisted for a college interview passed the identity-document check, and several who failed that check applied this year. Which statement follows necessarily?',
    option_a: 'Every applicant who passed the document check was shortlisted for interview',
    option_b: 'Some shortlisted interviewees failed the identity-document check',
    option_c: 'No applicant who failed the identity-document check was shortlisted for interview',
    option_d: 'Passing the identity-document check guarantees final admission',
    correct_answer: 'C',
    explanation: 'If Shortlisted → Passed check, its contrapositive Failed check → Not shortlisted must hold (C). A affirms the consequent (passing is necessary, not sufficient), B contradicts the premise and D jumps from interview shortlist to final admission.',
    difficulty: 'easy',
    source: 'PMDC 2025 Exam Style (MED Prep original)',
  },
  // ── LR-05 · Course of Action ──────────────────────────────────
  {
    key: 'lr-b1-t05-01',
    subject: 'Logical Reasoning',
    topic: 'Course of Action',
    question_text: 'Statement: At a busy teaching-hospital outpatient window, long queues recur because patients collecting already-printed laboratory reports must wait in the same single line used for paid first-time registrations. Which course of action most directly addresses the stated bottleneck?',
    option_a: 'Close first-time registration one hour earlier each working day',
    option_b: 'Announce penalties for patients standing in the line while keeping both tasks at one counter',
    option_c: 'Separate report pickup from paid first-time registration through a dedicated desk, window hours or verified pickup process',
    option_d: 'Require every laboratory test to be re-ordered on a fresh paper form at collection',
    correct_answer: 'C',
    explanation: 'The cause is two transaction types of very different duration sharing one service point; separating report collection from paid registration removes that conflict. A and D add delay or work, and B blames patients without changing the counter design.',
    difficulty: 'medium',
    source: 'PMDC 2025 Exam Style (MED Prep original)',
  },
]
