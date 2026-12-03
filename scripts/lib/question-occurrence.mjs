import { createHash } from "node:crypto";

const clean = (value) => String(value ?? "").trim();

export function questionEligibilityReason(row) {
  if (!clean(row?.question_text)) return "missing-stem";
  const options = ["option_a", "option_b", "option_c", "option_d"].map((key) =>
    clean(row?.[key]).replace(/\s+/g, " ")
  );
  if (options.some((option) => !option)) return "missing-option";
  // Preserve case and scientific symbols; normalize whitespace only.
  if (new Set(options).size !== 4) return "duplicate-options";
  if (row?.correct_answer != null && row.correct_answer !== "" &&
      !["A", "B", "C", "D"].includes(row.correct_answer)) return "invalid-answer-key";
  return null;
}

const digest = (value) => createHash("sha256").update(value).digest("hex").slice(0, 16);
function first(row, keys) {
  for (const key of keys) {
    const value = clean(row?.[key]);
    if (value) return value;
  }
  return "";
}

/** Identify source occurrences, never deduplicate by question wording. */
export function createOccurrenceIds(rows) {
  const fallbackOccurrences = new Map();
  const locatorOccurrences = new Map();
  return rows.map((row) => {
    const explicit = first(row, ["source_occurrence_id", "occurrence_id"]);
    const document = first(row, [
      "source_document_id", "document_id", "source_file", "source_path",
      "file_path", "filename", "file_name", "original_file",
    ]);
    const page = first(row, ["page", "page_number", "source_page"]);
    const question = first(row, [
      "question_number", "question_no", "question_index", "source_question_index",
      "occurrence_index",
    ]);
    let identity;
    let identityQuality;
    if (explicit) {
      identity = "explicit:" + explicit;
      identityQuality = "explicit";
    } else if (document && (page || question)) {
      identity = ["document:" + document, page && "page:" + page, question && "question:" + question]
        .filter(Boolean).join("|");
      identityQuality = "document-locator";
    } else {
      const fingerprint = JSON.stringify([
        clean(row?.source), clean(row?.subject), clean(row?.question_text),
        clean(row?.option_a), clean(row?.option_b), clean(row?.option_c),
        clean(row?.option_d), clean(row?.correct_answer),
      ]);
      const group = "fallback:" + digest(fingerprint);
      const ordinal = (fallbackOccurrences.get(group) ?? 0) + 1;
      fallbackOccurrences.set(group, ordinal);
      identity = group + "|occurrence:" + ordinal;
      identityQuality = "content-fallback";
    }
    const occurrence = (locatorOccurrences.get(identity) ?? 0) + 1;
    locatorOccurrences.set(identity, occurrence);
    const uniqueIdentity = occurrence === 1 ? identity : identity + "|repeated-locator-occurrence:" + occurrence;
    return { id: "found-" + digest(uniqueIdentity), identityQuality };
  });
}
