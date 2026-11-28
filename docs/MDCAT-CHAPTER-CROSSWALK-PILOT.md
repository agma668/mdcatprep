# MDCAT Chapter Crosswalk — Source-Label Pilot

**Status:** Proposed classification layer; review required before applying to question records  
**Date:** 2026-11-28  
**Scope:** The 50 chapter headings in `knowledge-base/questions/MDCAT_Practice_Questions.md` (Biology 17, Chemistry 20, Physics 13).

## Why this is a crosswalk, not a rewrite

The combined source already has meaningful subject/chapter buckets. The work needed first is to map those original labels to the site's canonical topical taxonomy without changing any question text, options, answers, or source labels. Keep the original chapter string in every occurrence record; use the canonical destination as an additional field. A paper year, collection name, or source filename must never become a syllabus chapter.

The current `lib/mdcat-topics.ts` is a product taxonomy whose own comments describe some subtopics as approximate. This document therefore proposes safe aliases and review queues; it does not claim final official PM&DC syllabus validation.

## Biology (17 source headings)

| Original source chapter | Proposed topical destination | Decision |
|---|---|---|
| Acellular Life | Biology → Ecology? | HOLD — viruses/prions/viroids do not fit the current product taxonomy cleanly; add/confirm an explicit chapter against syllabus |
| Bioenergetics | Biology → Bioenergetics | MAP |
| Biological Molecules | Biology → Biological Molecules | MAP |
| Biotechnology | Biology → Genetics (Biotechnology) | REVIEW — confirm current syllabus coverage and whether separate chapter is required |
| Body Fluids and Circulation | Biology → Coordination and Control? | HOLD — current taxonomy lacks a dedicated transport/circulation chapter |
| Cell Structure and Function | Biology → Cell Biology (Cell Structure) | MAP |
| Coordination and Control | Biology → Coordination and Control | MAP |
| Digestion | Biology → Homeostasis? | HOLD — current taxonomy lacks a dedicated digestion chapter |
| Enzymes | Biology → Biological Molecules (Enzymes) | MAP |
| Evolution | Biology → Ecology (Evolution) | REVIEW — confirm syllabus chapter/topic placement |
| Hemostasis | Biology → Body Fluids and Circulation (Hemostasis) | HOLD — dependent on adding/confirming circulation chapter |
| Immunity | Biology → Coordination and Control? | HOLD — current taxonomy lacks a dedicated immunity chapter |
| Inheritance | Biology → Genetics | MAP |
| Plants | Biology → Reproduction / Bioenergetics | HOLD — split concepts require question-level classification; do not force whole chapter |
| Reproduction | Biology → Reproduction | MAP |
| Respiration | Biology → Bioenergetics (Cellular respiration) | REVIEW — distinguish cellular respiration from human gas exchange/respiratory system |
| Support and Movement | Biology → Support and Movement | MAP |

## Chemistry (20 source headings)

| Original source chapter | Proposed topical destination | Decision |
|---|---|---|
| Alcohols and Phenols | Chemistry → Organic Chemistry | MAP |
| Aldehydes and Ketones | Chemistry → Organic Chemistry | MAP |
| Alkyl Halides | Chemistry → Organic Chemistry | MAP |
| Atomic Structure | Chemistry → Atomic Structure | MAP |
| Basic Concept | Chemistry → Basic Concepts | MAP |
| Carboxylic Acid | Chemistry → Organic Chemistry | MAP |
| Chemical Bonding | Chemistry → Chemical Bonding | MAP |
| Chemical Equilibrium | Chemistry → Chemical Equilibrium | MAP |
| Electrochemistry | Chemistry → Electrochemistry | MAP |
| Fundamental Principles of Organic Chemistry | Chemistry → Organic Chemistry | MAP |
| Gases | Chemistry → Basic Concepts (States of Matter) | MAP |
| Hydrocarbons | Chemistry → Organic Chemistry (Hydrocarbons and Fuels) | MAP |
| Industrial Chemistry | Chemistry → Basic Concepts? | HOLD — syllabus inclusion and correct chapter need verification |
| Liquids | Chemistry → Basic Concepts (States of Matter) | MAP |
| Macromolecules | Chemistry → Organic Chemistry? | REVIEW — may overlap biological/organic macromolecules; inspect records |
| Reaction Kinetics | Chemistry → Chemical Energetics? | HOLD — current taxonomy lacks a dedicated kinetics chapter |
| s and p Block Elements | Chemistry → s and p Block Elements | MAP |
| Solids | Chemistry → Basic Concepts (States of Matter) | MAP |
| Thermochemistry | Chemistry → Chemical Energetics | MAP |
| Transition Elements | Chemistry → s and p Block Elements? | REVIEW — retain distinct label until syllabus mapping is confirmed |

## Physics (13 source headings)

| Original source chapter | Proposed topical destination | Decision |
|---|---|---|
| Atomic Spectra | Physics → Modern Physics | MAP |
| Current Electricity | Physics → Electricity and Magnetism | MAP |
| Dawn of Modern Physics | Physics → Modern Physics | MAP |
| Electromagnetic Induction | Physics → Electricity and Magnetism | MAP |
| Electromagnetism | Physics → Electricity and Magnetism | MAP |
| Electronics | Physics → Electricity and Magnetism? | REVIEW — check electronics subtopics and current syllabus scope |
| Electrostatics | Physics → Electricity and Magnetism | MAP |
| Force and Motion | Physics → Kinematics / Dynamics | REVIEW — question-level split required; do not assign entire bucket to one leaf |
| Nuclear Physics | Physics → Modern Physics | MAP |
| Rotational and Circular Motion | Physics → Kinematics / Dynamics | REVIEW — question-level split required |
| Thermodynamics | Physics → Heat and Thermodynamics | MAP |
| Waves | Physics → Oscillations and Waves | MAP |
| Work and Energy | Physics → Work and Energy | MAP |

## Safe application rules

1. Apply only rows marked **MAP** as deterministic chapter aliases, and preserve the original label alongside the canonical destination.
2. **REVIEW** rows need question-level review; a whole source bucket may contain multiple concepts.
3. **HOLD** rows must remain visible in the classification queue, not be silently omitted or assigned to a misleading chapter.
4. Do not merge distinct source questions merely because their chapter labels map to the same destination.
5. This crosswalk does not establish answer accuracy, copyright permission, public visibility, or final syllabus compliance.
6. Before changing runtime routing, validate each proposed destination against the applicable official PM&DC syllabus and the actual question records.

## Current limitation

The GitHub-tracked combined Markdown source declares 3,594 records and the pilot audit reconciles the 3,594 question markers. The separate CSV is listed in the knowledge-base index but its large-file contents were not returned by the repository file reader in this session. The 13K+ private/local corpus and its manifest are still not present on tracked `main`. This pilot therefore classifies source chapter labels, not the full 13K+ question records.


## Revision — checked against the repository's PM&DC 2025 syllabus map (2026-11-28)

The initial proposal above was a preliminary alias sketch. It is superseded wherever it conflicts with the official-unit map in `knowledge-base/notes/PMDC_2025_Syllabus_Map.md`. In particular, **Acellular Life, Enzymes, Evolution, Circulation, Immunity, Respiration, Digestion and Biotechnology are distinct Biology units**; enzymes must not be folded into Biological Molecules, and respiration questions must be checked to distinguish the human respiratory system from cellular respiration in Bioenergetics.

Chemistry now has explicit destinations for Fundamental Concepts, Gases, Liquids, Solids, Reaction Kinetics, Transition Elements, Hydrocarbons, Alkyl Halides, Alcohols and Phenols, Aldehydes and Ketones, Carboxylic Acids, Macromolecules and Industrial Chemistry. Physics now has explicit destinations for Vectors and Equilibrium, Force and Motion, Rotational and Circular Motion, Alternating Current, Electronics, Dawn of Modern Physics, Atomic Spectra and Nuclear Physics. Existing broad runtime chapters are retained where needed for backwards compatibility.

The runtime taxonomy was extended additively in `lib/mdcat-topics.ts`; no question records, stems, options or answer keys were edited. The machine-readable crosswalk at `data/question-bank/mdcat-chapter-crosswalk.json` now has all 50 source-heading entries, and a destination check found **zero crosswalk destinations missing from the runtime taxonomy**. Rows marked REVIEW/HOLD still require question-level review and are not automatic ingestion instructions.

Important: the syllabus map itself notes source-PDF layout defects (including the Liquids unit and combined Biology row). Keep its caveats and use the official unit names, not a literal OCR/table-row interpretation.
