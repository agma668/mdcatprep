# Content library

Every question, flashcard and note this platform serves, filed by **test → kind →
subject → chapter**. The four kinds are `mcqs/`, `flashcards/`, `notes/` and
`past-papers/`, and the folder names are the slugs the site uses, so a file here
maps to a page a student can open.

This tree is **generated**. `node --experimental-strip-types scripts/build-content-library.mjs`
writes it from the banks in `lib/`, reads its own output back and prints the
totals; hand edits are overwritten on the next run. Add or fix content in the
bank, then rebuild.

## What is here

| Kind | What a file holds |
| --- | --- |
| `mcqs/<subject>/<chapter>/questions.json` | One chapter's MCQs, with the key when the source printed one |
| `flashcards/<subject>/<deck>/cards.json` | One flashcard deck (front / back / hint) |
| `notes/<subject>/<unit>/notes.md` | One notes unit, as Markdown |
| `past-papers/<year>/<subject>/questions.json` | A whole-paper set, labelled with the year **its source used** |

## Counts (this build)

- **16,647** medical questions: 9,536 chaptered, 4,448 unfiled, 2,663 in past-paper sets
- **730** questions in the other test banks (BFAP Pre-Medical 465, unkeyed HEC scholarship scan transcriptions 60, NUST NET 81, PMA 41, NUMS psych scenarios 3, NUMS 2025 memory-based set 80)
- **463** flashcards in 22 decks
- **52** notes units

`_index.json` carries the same numbers per test and per chapter, plus the
reconciliation: records in the source banks versus records written here.

## The tests

| Folder | Test | Content |
| --- | --- | --- |
| `mdcat/` | MDCAT | Owns `lib/topicals-bank.ts + lib/founder-bank.ts + lib/pipeline-bank.ts` |
| `nums/` | NUMS | Shares `content/mdcat/` |
| `uhs/` | UHS | Shares `content/mdcat/` |
| `szabmu/` | SZABMU | Shares `content/mdcat/` |
| `etea/` | KMU ETEA | Shares `content/mdcat/` |
| `shifa/` | Shifa (STMU) | Shares `content/mdcat/` |
| `hec-usat-m/` | HEC Balochistan & Ex-FATA Scholarship (Pre-Medical) | Owns `lib/usat-comprehensive-bank.ts + lib/hec-scholarship-papers.ts (2022 & 2023 unkeyed scan transcriptions)` |
| `nust-net/` | NUST NET | Owns `lib/nust-questions.ts` |
| `giki/` | GIKI | Shares `content/nust-net/` |
| `lums/` | LUMS SBASSE | No question bank — SAT, ACT or LCAT guidance only |
| `pma/` | PMA Long Course | Owns `lib/pma-questions.ts` |
| `issb/` | ISSB | Shares `content/pma/` |

## Rules this tree keeps

1. **A question is filed once.** Six medical tests share one paper's content; the
   records live under `mdcat/` and each one lists the tests it serves. Copies in
   six folders would drift apart.
2. **An unplaced question is not guessed.** Rows that carry an extraction bucket
   instead of a chapter sit in `_unfiled/` with the bucket name kept.
3. **A past paper is only called official when it is.** The year in a past-paper
   folder is the label its source set used. `lib/founder-bank.ts` and
   `lib/topicals.ts` say the same, and every past-paper file repeats it.
4. **No answer is invented.** `correct_answer: null` means the source printed no
   key; those rows are practice-only and must never be scored.
5. **No brand names.** Commercial compilations are absent from the banks, so they
   are absent here.
