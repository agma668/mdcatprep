// Distractor autopsies — the "why was that wrong?" engine.
//
// For every high-yield MCQ, this maps each WRONG option to the cognitive
// trap it sets and how to neutralize it. Unlike a plain explanation (which
// only covers the right answer), an autopsy shows the student the trap they
// nearly fell for — the single highest-yield exam skill is recognizing
// distractors, not just knowing facts.
//
// Data contract (keyed by the question's stable `key` so it never collides
// with edits to the question bodies themselves):
//   [questionKey] => {
//     trapPerOption: { 'A' | 'B' | 'C' | 'D': { why: string, counter: string } }
//       // 'A' is dropped (it's the correct answer); each wrong option gets:
//       //   why     — the trap that makes this option tempting
//       //   counter — one line to defeat it
//     rule: string   // the one-line exam rule this question tests
//   }
//
// Content authored by FOUNDER (orchestrator / academic content owner).

import { PHYSICS_GAP_AUTOPSIES } from "./physics-gap-autopsies.ts"
import { BATCH1_GAP_AUTOPSIES } from "./batch1-gap-autopsies.ts"
import { BATCH2_OWN_DEPTH_AUTOPSIES } from "./batch2-own-depth-autopsies.ts"
import { BATCH3_OWN_DEPTH_AUTOPSIES } from "./batch3-own-depth-autopsies.ts"

export type DistractorAutopsy = {
  trapPerOption: Record<string, { why: string; counter: string }>
  rule: string
}

/**
 * Look up the distractor autopsy for a bundled question by its stable key.
 * Bundled questions carry `key`; bank rows carry `id` and resolve here only
 * if their key was preserved. Returns undefined when no authored autopsy
 * exists yet — callers must render nothing, never a fake.
 */
export function autopsyFor(
  key: string | null | undefined,
  resolve?: (k: string) => DistractorAutopsy | undefined
): DistractorAutopsy | undefined {
  const k = key ?? "";
  if (!k) return undefined;
  return resolve ? resolve(k) : DISTRACTOR_AUTOPSIES[k];
}

export const DISTRACTOR_AUTOPSIES: Record<string, DistractorAutopsy> = {
  // Biology · Cell Structure
  'ee0479e0-ca45-5ce9-ba53-21c76653678a': {
    trapPerOption: {
      B: { why: "The Golgi modifies and packages proteins — it looks 'active' but it never makes ATP.", counter: 'ATP synthesis = mitochondria only. Golgi is the packaging plant.' },
      C: { why: "Ribosomes build proteins and are high-energy workers, tempting students to link 'energy' with activity.", counter: 'Ribosomes consume energy (protein synthesis); they do not produce it.' },
      D: { why: "Lysosomes sound destructive and 'powerful', so students guess them for energy work.", counter: 'Lysosomes are the cell shredder (digestion), not the power plant.' },
    },
    rule: 'Cellular ATP is made in the mitochondrion — associate energy production exclusively with this organelle.',
  },

  // Biology · Cell Structure (plant-only structure)
  'f7f9cb5e-f1ec-5e84-98ba-c797da5e8d8c': {
    trapPerOption: {
      A: { why: "Mitochondria are in almost all cells, but students forget plants have them too — and 'only in plants' invites a false 'energetic' guess.", counter: "Chloroplasts are the ONLY listed organelle restricted to photosynthetic cells." },
      B: { why: "The nucleus is essential and central, making it an intuitive 'special' pick — but every cell has one.", counter: "'Only in plants' needs a photosynthetic/plant-specific structure; nucleus is universal." },
      D: { why: "Ribosomes are tiny and seemed like a niche answer to some students — but they exist in all cells (even prokaryotes).", counter: 'Ribosomes are universal; plant-only = chloroplast, cell wall, large central vacuole.' },
    },
    rule: 'Plant-only structures: chloroplast, cell wall, and large central vacuole — everything else listed is universal.',
  },
  // P-01 Vectors & Equilibrium (20) + P-12 Alternating Current (20)
  ...PHYSICS_GAP_AUTOPSIES,
  // Batch t5-batch1-gaps: 84 Chemistry + 60 Physics + 3 National-MDCAT LR
  ...BATCH1_GAP_AUTOPSIES,
  // Batch t5-batch2-depth: 60 own-depth science items (B-12/P-15/B-07/P-14/B-16)
  ...BATCH2_OWN_DEPTH_AUTOPSIES,
  // Batch t5-batch3-depth: 60 own-depth science items (B-14/C-12/C-13/C-15/C-16)
  ...BATCH3_OWN_DEPTH_AUTOPSIES,
}
