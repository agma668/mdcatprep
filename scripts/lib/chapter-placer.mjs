// chapter-placer.mjs — place a question into its syllabus chapter, or decline to.
//
// Several sources in the inbox are mixed compilations: their PDFs print questions but no chapter,
// so the banks file them under a `Mixed Bank` bucket and the public pages hide them. This module is
// the one piece of evidence the site can still use — the question's own wording — measured against
// the rows whose chapter the source file itself printed.
//
// EVIDENCE, NOT GUESSWORK
//   * Training labels are the chapter names of `data/MCQS_FINAL` rows whose `source_file` is a
//     chapter file ("Biology/04-Coordination and Control.json"). The label is the file's, not a
//     later inference.
//   * Only the row's own subject is searched: a Biology question is never placed in a Chemistry
//     chapter, which is what let cross-subject confusions through in the first measurement.
//   * A placement is returned only when the nearest neighbours agree past CHAPTER_FLOOR. Below it
//     the caller keeps its bucket; a chapter that cannot be supported is not written.
//   * `measure()` re-runs the same search on a held-out fifth of the labelled rows and reports the
//     agreement, so every regeneration states the accuracy it is relying on instead of claiming it.

import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const STATUS = path.join(ROOT, 'data/MCQS_FINAL/by_status');

/** How much of the vote one chapter needs before its placement is written. */
export const CHAPTER_FLOOR = 0.5;
/** Neighbours consulted; 25 measured better than 10 or 40 on the held-out fifth. */
const K = 25;

// The seam in lib/topicals.ts folds these spellings together; a placement must use the surviving
// chapter so a row never lands on a page the hub does not list.
const ALIAS = {
  'Biology|Genetics': 'Inheritance',
  'Biology|Cell Structure': 'Cell Biology',
  'Physics|Kinematics': 'Force And Motion',
  'Physics|Oscillations and Waves': 'Waves',
};
const canonical = (subject, chapter) => ALIAS[`${subject}|${chapter}`] || chapter;

const STOP = new Set(
  'the a an of in on at to for from with by as is are was were be been being that this these those it its which what why how when where who whom whose not no nor and or if then than so such can could may might must shall should will would do does did done have has had also more most less least very both each other another between among within into over under about above below after before during while same different following statement correct incorrect true false question answer option'.split(
    ' '
  )
);

const words = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w));

const textOf = (r) =>
  [r.question_text, r.option_a, r.option_b, r.option_c, r.option_d].filter(Boolean).join(' ');

const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

// A scanned page can arrive as `Gol9, CDmplex The ----- model of plasma … l>n>-teJns`. Moving such a
// row from a hidden bucket onto a chapter page would publish the scan damage, so the placer asks for
// a text that reads like text first. Chemistry formulae (H2SO4) are one token among many in a real
// stem; here they only count against a row when they are everywhere.
const suspiciousToken = (tok) => {
  if (/[\uFFFD\u2022\u25A1|<>~]/.test(tok)) return true;
  if (/^-{2,}$/.test(tok)) return true;
  if (/\d/.test(tok) && /[A-Za-z]/.test(tok)) return true;
  if (/^[A-Za-z]+$/.test(tok) && tok.length >= 6) {
    const vowels = (tok.match(/[aeiouy]/gi) || []).length / tok.length;
    if (vowels < 0.25) return true;
  }
  return false;
};
const scanNoise = (row) => {
  const tokens = textOf(row).split(/\s+/).filter(Boolean);
  if (tokens.length < 6) return 0;
  return tokens.filter(suspiciousToken).length / tokens.length;
};

/** Labelled rows: only the ones a chapter file named, with a stem and four options. */
function labelledRows() {
  const out = [];
  for (const name of ['ready.json', 'needs_key.json']) {
    const doc = readJson(path.join(STATUS, name));
    if (!doc) continue;
    for (const r of doc.questions || []) {
      if (!/\d{2}-/.test(r.source_file || '')) continue;
      if (!r.chapter || !r.subject) continue;
      if (!r.question_text || !r.option_a || !r.option_b || !r.option_c || !r.option_d) continue;
      out.push(r);
    }
  }
  const seen = new Set();
  const unique = [];
  for (const r of out) {
    const sig = words(textOf(r)).join(' ');
    if (!sig || seen.has(sig)) continue;
    seen.add(sig);
    unique.push(r);
  }
  return unique;
}

function buildModel(rows) {
  const df = new Map();
  const counts = rows.map((r) => {
    const m = new Map();
    for (const w of words(textOf(r))) m.set(w, (m.get(w) || 0) + 1);
    for (const w of m.keys()) df.set(w, (df.get(w) || 0) + 1);
    return m;
  });
  const N = rows.length || 1;
  const idf = new Map();
  for (const [w, d] of df) idf.set(w, Math.log((N + 1) / (d + 1)) + 1);

  const vector = (bag) => {
    const v = new Map();
    let norm = 0;
    for (const [w, c] of bag) {
      const id = idf.get(w);
      if (!id) continue;
      const x = (1 + Math.log(c)) * id;
      v.set(w, x);
      norm += x * x;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [w, x] of v) v.set(w, x / norm);
    return v;
  };

  const bySubject = new Map();
  rows.forEach((r, i) => {
    const subject = r.subject;
    if (!bySubject.has(subject)) bySubject.set(subject, { vecs: [], labels: [] });
    const bucket = bySubject.get(subject);
    bucket.vecs.push(vector(counts[i]));
    bucket.labels.push(canonical(subject, r.chapter));
  });
  return { bySubject, vector, vocab: new Set(df.keys()), subjects: new Set(bySubject.keys()) };
}

const dot = (a, b) => {
  let s = 0;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  for (const [w, x] of small) {
    const y = big.get(w);
    if (y) s += x * y;
  }
  return s;
};

function nearest(model, row) {
  const bucket = model.bySubject.get(row.subject);
  if (!bucket) return null;
  const v = model.vector(new Map(words(textOf(row)).map((w) => [w, 1])));
  if (!v.size) return null;
  const best = [];
  for (let i = 0; i < bucket.vecs.length; i++) {
    const s = dot(v, bucket.vecs[i]);
    if (s <= 0.02) continue;
    if (best.length < K) {
      best.push([s, i]);
      best.sort((a, b) => a[0] - b[0]);
    } else if (s > best[0][0]) {
      best[0] = [s, i];
      best.sort((a, b) => a[0] - b[0]);
    }
  }
  if (!best.length) return null;
  const votes = new Map();
  let total = 0;
  for (const [s, i] of best) {
    const label = bucket.labels[i];
    votes.set(label, (votes.get(label) || 0) + s);
    total += s;
  }
  const ranked = [...votes.entries()].sort((a, b) => b[1] - a[1]);
  return { chapter: ranked[0][0], share: ranked[0][1] / total };
}

/**
 * One placer per process: the model is built on first use and reused for every row.
 * `place()` returns `{ chapter, share }` when the neighbours clear the floor, else null.
 */
export function chapterPlacer({ floor = CHAPTER_FLOOR, minFamiliar = 0.55 } = {}) {
  let model = null;
  const load = () => {
    model = model || buildModel(labelledRows());
    return model;
  };
  /**
   * Share of a row's stem words that occur anywhere in the labelled chapters. A scan that turned
   * into `Gol9, CDmplex The ----- model` scores near zero, and such a row must not be moved from a
   * hidden bucket onto a public chapter page just because its nearest neighbours happen to vote.
   */
  const familiar = (row) => {
    const m = load();
    const words_ = words(row.question_text);
    if (!words_.length) return 0;
    const vocab = m.vocab;
    return words_.filter((w) => vocab.has(w)).length / words_.length;
  };
  return {
    get subjects() {
      return load().subjects;
    },
    get trainedOn() {
      return [...load().bySubject.values()].reduce((n, b) => n + b.vecs.length, 0);
    },
    familiar,
    place(row) {
      if (/\uFFFD/.test(textOf(row))) return null;
      if (familiar(row) < minFamiliar || scanNoise(row) > 0.12) return null;
      // "… react through a special C) Competitive inhibition feature": options ran into the stem.
      if (/[A-D][).]\s+[A-Za-z]/.test(String(row.question_text || ''))) return null;
      const r = nearest(load(), row);
      if (!r || r.share < floor) return null;
      return r;
    },
    /**
     * Agreement on a held-out fifth, at the floor this placer uses. Rebuilds a model that has not
     * seen the tested row, so the number is not the model grading its own homework.
     */
    measure() {
      const rows = labelledRows();
      const perSubject = new Map();
      for (const r of rows) {
        const k = `${r.subject}|${r.chapter}`;
        if (!perSubject.has(k)) perSubject.set(k, []);
        perSubject.get(k).push(r);
      }
      const train = [];
      const test = [];
      for (const list of perSubject.values()) list.forEach((r, i) => (i % 5 === 0 ? test : train).push(r));
      const small = buildModel(train);
      let placed = 0;
      let placedRight = 0;
      for (const r of test) {
        const p = nearest(small, r);
        if (!p || p.share < floor) continue;
        placed += 1;
        if (p.chapter === canonical(r.subject, r.chapter)) placedRight += 1;
      }
      return {
        train: train.length,
        test: test.length,
        placed,
        coverage: test.length ? placed / test.length : 0,
        accuracy: placed ? placedRight / placed : 0,
      };
    },
  };
}
