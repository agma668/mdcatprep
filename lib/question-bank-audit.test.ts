import assert from "node:assert/strict";
import { test } from "node:test";
import { MDCAT_QUESTIONS } from "./mdcat.ts";
import { NUST_NET_BANK } from "./nust-questions.ts";
import { PMA_QUESTIONS } from "./pma-questions.ts";
import { USAT_ELITE_BANK } from "./usat-comprehensive-bank.ts";
import { auditQuestionBank } from "./question-bank-audit.ts";

test("bundled MDCAT bank has stable identities and complete MCQ structure", () => {
  const issues = auditQuestionBank(MDCAT_QUESTIONS);
  assert.equal(issues.length, 0, JSON.stringify(issues.slice(0, 30), null, 2));
});

test("bundled HEC scholarship-preparation bank has stable identities and complete MCQ structure", () => {
  const issues = auditQuestionBank(USAT_ELITE_BANK);
  assert.equal(issues.length, 0, JSON.stringify(issues.slice(0, 30), null, 2));
});

test("bundled NUST-pattern bank has stable identities and complete MCQ structure", () => {
  const issues = auditQuestionBank(NUST_NET_BANK);
  assert.equal(issues.length, 0, JSON.stringify(issues.slice(0, 30), null, 2));
});

test("bundled PMA bank has stable identities and valid text/figure question structure", () => {
  const issues = auditQuestionBank(PMA_QUESTIONS);
  assert.equal(issues.length, 0, JSON.stringify(issues.slice(0, 30), null, 2));
});

test("auditor reports duplicate keys, duplicate prompts and invalid answer labels", () => {
  const base = {
    key: "first",
    subject: "Biology",
    question_text: "  What is ATP? ",
    option_a: "Energy currency",
    option_b: "A lipid",
    option_c: "A mineral",
    option_d: "A vitamin",
    correct_answer: "A",
    explanation: "ATP transfers usable energy.",
  };
  const issues = auditQuestionBank([
    base,
    {
      ...base,
      key: "first",
      question_text: "what is   atp?",
    },
    {
      ...base,
      key: "bad-answer",
      question_text: "Which organelle produces most ATP?",
      correct_answer: "E",
      explanation: "This fixture intentionally contains invalid data.",
    },
  ]);

  assert.deepEqual(
    issues.map((issue) => issue.code),
    ["duplicate_key", "duplicate_question_text", "invalid_correct_answer"],
  );
});

test("auditor matches option-reshuffled copies by correct option text", () => {
  const issues = auditQuestionBank([
    {
      key: "original",
      subject: "Chemistry",
      question_text: "Which ion is the electrophile in benzene nitration?",
      option_a: "NO₂",
      option_b: "NO₂⁺",
      option_c: "NO₃⁻",
      option_d: "HNO₃",
      correct_answer: "B",
      explanation: "Nitronium ion attacks the ring.",
    },
    {
      key: "reshuffled",
      subject: "Chemistry",
      question_text: "Which ion is the electrophile in benzene nitration?",
      option_a: "HNO₃",
      option_b: "NO₃⁻",
      option_c: "NO₂",
      option_d: "NO₂⁺",
      correct_answer: "D",
      explanation: "Same item after option shuffle.",
    },
  ]);

  assert.deepEqual(
    issues.map((issue) => [issue.key, issue.code]),
    [["reshuffled", "duplicate_question_text"]],
  );
});

test("same stem and option set with different correct option text is a key conflict, never a silent merge", () => {
  const base = {
    subject: "Physics",
    question_text: "For an ideal transformer, Vp/Vs equals:",
    option_a: "Ns/Np",
    option_b: "Np/Ns",
    option_c: "Is/Ip squared",
    option_d: "Zero",
    explanation: "Ideal transformer turn ratio.",
  };
  const issues = auditQuestionBank([
    { ...base, key: "keyed-a", correct_answer: "A" },
    { ...base, key: "keyed-b", correct_answer: "B" },
  ]);

  assert.deepEqual(
    issues.map((issue) => [issue.key, issue.code]),
    [["keyed-b", "answer_key_conflict"]],
  );
});

test("reused stems with distinct option sets stay distinct, and signs, radicals and charges are preserved", () => {
  const spelling = (key: string, correct: string, wrong: string[]) => ({
    key,
    subject: "English",
    question_text: "Pick the correctly spelled word.",
    option_a: correct,
    option_b: wrong[0],
    option_c: wrong[1],
    option_d: wrong[2],
    correct_answer: "A",
    explanation: `${correct} is spelled correctly.`,
  });
  const clean = auditQuestionBank([
    spelling("spell-1", "Occurrence", ["Occurence", "Occourence", "Ocurrence"]),
    spelling("spell-2", "Accommodation", ["Acommodation", "Accomodation", "Acomodation"]),
    {
      key: "signs",
      subject: "Chemistry",
      question_text: "Heat Q in an adiabatic process is:",
      option_a: "+1",
      option_b: "-1",
      option_c: "0",
      option_d: "+2",
      correct_answer: "C",
      explanation: "No heat crosses an adiabatic boundary.",
    },
    {
      key: "radicals",
      subject: "Physics",
      question_text: "Speed after falling height h from rest:",
      option_a: "gh",
      option_b: "√(gh)",
      option_c: "2gh",
      option_d: "√(2gh)",
      correct_answer: "D",
      explanation: "v = sqrt(2gh).",
    },
    {
      key: "charges",
      subject: "Chemistry",
      question_text: "Electrophile in nitration:",
      option_a: "NO₂",
      option_b: "NO₂⁺",
      option_c: "NO₃⁻",
      option_d: "HNO₃",
      correct_answer: "B",
      explanation: "Nitronium.",
    },
    {
      key: "punctuation",
      subject: "English",
      question_text: "Choose the correctly punctuated sentence.",
      option_a: "What's your name?",
      option_b: "Whats your name?",
      option_c: "What's your name.",
      option_d: "Whats your name.",
      correct_answer: "A",
      explanation: "Apostrophe and question mark required.",
    },
  ]);
  assert.deepEqual(clean, []);

  const repeated = auditQuestionBank([
    {
      ...spelling("spell-dup", "Occurrence", ["Occurence", "Occourence", "Occurence"]),
    },
    {
      key: "ligature-dup",
      subject: "Biology",
      question_text: "Cartilage healing is diﬀicult because:",
      option_a: "Avascular",
      option_b: "avascular",
      option_c: "Calcified",
      option_d: "Innervated",
      correct_answer: "C",
      explanation: "Fixture with a repeated distractor after case folding.",
    },
  ]);
  assert.deepEqual(
    repeated.map((issue) => [issue.key, issue.code]),
    [
      ["spell-dup", "duplicate_option"],
      ["ligature-dup", "duplicate_option"],
    ],
  );
});

test("keyed empty option is reported and unkeyed practice mode never invents a key or demands explanations", () => {
  const broken = {
    key: "empty-b",
    subject: "Biology",
    question_text: "Haemophilia inheritance pattern:",
    option_a: "Autosomal dominant",
    option_b: "",
    option_c: "Autosomal recessive",
    option_d: "Mitochondrial",
    correct_answer: "B",
  };
  const strictIssues = auditQuestionBank([broken]);
  assert.deepEqual(
    strictIssues.map((issue) => issue.code),
    ["missing_option", "answer_points_to_empty_option", "missing_explanation"],
  );

  const practiceIssues = auditQuestionBank(
    [
      { ...broken, key: "practice-no-key", option_b: "X-linked recessive", correct_answer: null },
      { ...broken, key: "practice-bad-letter", correct_answer: "F" },
    ],
    { allowUnkeyed: true, requireExplanation: false },
  );
  assert.deepEqual(
    practiceIssues.map((issue) => [issue.key, issue.code]),
    [
      ["practice-bad-letter", "invalid_correct_answer"],
      ["practice-bad-letter", "missing_option"],
    ],
  );
});

test("figure questions may omit text options but still need an explanation and answer key", () => {
  const issues = auditQuestionBank([
    {
      key: "figure-1",
      category: "Non-Verbal",
      question_text: "Which figure completes the sequence?",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      correct_answer: "C",
      explanation: "The sequence rotates clockwise.",
      figure: { style: "rotation-series" },
    },
  ]);

  assert.deepEqual(issues, []);
});
