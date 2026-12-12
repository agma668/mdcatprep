// Per-option distractor autopsies for Batch t5-batch2-depth (60 original items):
//   B-12 Immunity, P-15 Atomic Spectra, B-07 Evolution, P-14 Dawn of Modern Physics,
//   B-16 Biotechnology — 12 each (3A/3B/3C/3D per unit).
// Authored 2026-12-11 against each item's stem, options and worked rationale.

import type { DistractorAutopsy } from "./distractor-autopsies.ts";

export const BATCH2_OWN_DEPTH_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "bio-b12-01": {
    trapPerOption: {
      A: { why: "Active immunity requires the recipient's own lymphocytes to respond and form memory cells.", counter: "Colostrum supplies finished IgA; the suckling infant is not mounting an anti-pathogen immune response." },
      C: { why: "'Passive' is right but 'artificial' is wrong: no needle or laboratory antiserum is involved.", counter: "Breastfeeding is a natural maternal transfer route; artificial passive means injected immunoglobulin." },
      D: { why: "Milk antibody is not a vaccine antigen stimulating the infant's immune system.", counter: "Vaccination = artificial ACTIVE immunity; swallowed IgA acts locally and preformed." },
    },
    rule: "Classify by (1) how antibodies arrive (made by recipient = active, transferred ready-made = passive) and (2) route (natural birth/milk/infection vs artificial injection/vaccine).",
  },
  "bio-b12-02": {
    trapPerOption: {
      A: { why: "Confuses the vaccine arm with the immunoglobulin injection asked about.", counter: "Immunoglobulin works within hours and wanes over weeks; only the vaccine builds memory cells." },
      B: { why: "Natural passive transfer occurs across placenta or in milk, not by clinical injection.", counter: "Injecting human immunoglobulin is an artificial medical route → artificial passive." },
      C: { why: "Ready-made specific anti-rabies antibody is adaptive and antigen-specific, not innate.", counter: "Neutrophils do not neutralize rabies virus specifically; immunoglobulin binds viral antigen." },
    },
    rule: "Post-exposure rabies care pairs passive immunoglobulin (instant, short-lived) with active vaccine (delayed, durable memory).",
  },
  "bio-b12-03": {
    trapPerOption: {
      B: { why: "Describes a slow primary-like response and forgets class switching to IgG.", counter: "Memory cells respond within days with abundant IgG; IgM-only is characteristic of a first exposure." },
      C: { why: "A booster IS an antigenic stimulus (toxoid), so no live disease is needed for a response.", counter: "Purified tetanus toxoid re-stimulates memory B cells without causing tetanus." },
      D: { why: "Toxoid is inactivated toxin antigen, not preformed antitoxin antibody.", counter: "Injected antitoxin would be passive immunization; toxoid actively boosts the student's own IgG." },
    },
    rule: "Secondary (anamnestic) response: shorter lag, higher peak titre, longer persistence and IgG predominance via memory B cells.",
  },
  "bio-b12-04": {
    trapPerOption: {
      A: { why: "Assigns B-cell maturation to the thymus; 'B' = bone marrow (or bursa in birds).", counter: "Normal marrow still makes B cells; the missing organ matures T cells, crippling CMI and T-help." },
      B: { why: "Complement components (C3 etc.) are synthesized mainly by the liver, not the thymus.", counter: "Thymic aplasia removes T-cell education, not hepatic acute-phase/complement protein synthesis." },
      D: { why: "Neutrophils are granulocytes produced and matured in bone marrow, independent of thymus.", counter: "Innate neutrophil chemotaxis remains largely intact when only the thymus is absent." },
    },
    rule: "B cells mature in Bone marrow; T cells mature in the Thymus. Helper CD4 T cells link cellular and humoral arms.",
  },
  "bio-b12-05": {
    trapPerOption: {
      A: { why: "T cells never secrete immunoglobulins — that is the plasma B-cell role.", counter: "Loss of CD4 help impairs B-cell activation precisely because antibodies come from B cells needing T-help." },
      B: { why: "Phagocytosis is performed by neutrophils, monocytes and macrophages, not CD4 T cells.", counter: "Helper T cells direct immune cells through cytokines such as IL-2, IL-4 and IFN-γ." },
      D: { why: "Mucosal barriers are epithelial/mucus defences, not circulating CD4 lymphocytes.", counter: "Opportunistic infections arise from failed immune coordination after barrier breach, not lost skin." },
    },
    rule: "CD4 helper T cells are cytokine-secreting coordinators; only plasma B cells secrete antibody.",
  },
  "bio-b12-06": {
    trapPerOption: {
      B: { why: "Fab binds the bacterial epitope, not the macrophage's Fc receptor.", counter: "Papain separates Fab arms from the Fc stem; the stem engages Fc receptors after Fab docks on antigen." },
      C: { why: "Light chains contribute only to the variable antigen-binding site, never Fc-receptor docking.", counter: "Fc is formed solely from paired heavy-chain constant domains." },
      D: { why: "Disulfide bonds stabilize chain structure covalently; they are not catalytic active sites.", counter: "IgG is not an enzyme; receptor recognition reads folded Fc protein domains, not S–S linkages." },
    },
    rule: "Fab = antigen binding (variable H+L tips); Fc = constant heavy-chain stem bound by phagocyte Fc receptors and C1q.",
  },
  "bio-b12-07": {
    trapPerOption: {
      A: { why: "Neutralization blocks binding of soluble toxin or virus, not enhanced engulfment of a coated cell.", counter: "The stem describes increased phagocytosis of whole bacteria via opsonin receptors." },
      B: { why: "Agglutination cross-links particles into clumps but does not itself engage phagocyte Fc/C3b receptors.", counter: "Improved receptor-mediated uptake by neutrophils/macrophages defines opsonization." },
      C: { why: "Antibodies are not lytic enzymes and cannot directly digest bacterial walls.", counter: "Lysis needs membrane-attack complement (C5b-9) or cytotoxic cells; IgG here tags the target." },
    },
    rule: "Opsonins (IgG, C3b) coat microbes to promote phagocytosis; neutralization blocks toxins/viruses without requiring engulfment.",
  },
  "bio-b12-08": {
    trapPerOption: {
      A: { why: "Basophils are the LEAST abundant granulocytes and release histamine rather than forming pus.", counter: "Neutrophils are ~50–70% of circulating WBCs and the main pus-forming phagocytes." },
      C: { why: "B lymphocytes mediate humoral immunity; they are not first-wave phagocytes.", counter: "Memory B cells respond on re-exposure by clonal expansion and plasma-cell differentiation." },
      D: { why: "Platelets (thrombocytes) are clotting fragments, not lysosomal phagocytes.", counter: "Haemostasis seals the cut; bacterial engulfment belongs to neutrophils and macrophages." },
    },
    rule: "Innate cellular order: neutrophils arrive first in acute bacterial inflammation; monocytes/macrophages dominate later.",
  },
  "bio-b12-09": {
    trapPerOption: {
      B: { why: "Arteriolar constriction would pallor/cool the site and trap defenders away from tissue.", counter: "Histamine dilates vessels, increasing blood flow — the opposite of vasoconstriction." },
      C: { why: "Fibroblasts lay down repair collagen; they do not turn into plasma cells under histamine.", counter: "Plasma cells differentiate from activated B lymphocytes, not connective-tissue fibroblasts." },
      D: { why: "Inflammatory mediators PROMOTE margination and chemotaxis of neutrophils out of vessels.", counter: "Suppressing chemotaxis would impair defence rather than produce redness and swelling." },
    },
    rule: "Cardinal signs of inflammation come from vasodilation (redness/heat) and increased vascular permeability (swelling).",
  },
  "bio-b12-10": {
    trapPerOption: {
      A: { why: "Anti-D prevents, rather than stimulates, the mother's active anti-D memory response.", counter: "Clearing fetal Rh⁺ cells removes the immunizing stimulus before maternal B cells respond." },
      B: { why: "A mother's own Rh status cannot be rewritten by immunoglobulin injections.", counter: "Only fetal Rh⁺ cells entering maternal blood are targeted for rapid clearance." },
      D: { why: "Destroying fetal erythrocytes in utero would cause the very haemolysis we are preventing.", counter: "Anti-D is given to the mother postpartum (and antenatally as prophylaxis) to clear fetal cells in HER circulation." },
    },
    rule: "Rh prophylaxis = passive anti-D given to the unsensitized Rh⁻ mother around delivery to prevent her ACTIVE sensitization.",
  },
  "bio-b12-11": {
    trapPerOption: {
      A: { why: "Group O plasma normally contains BOTH anti-A and anti-B antibodies.", counter: "That is why whole-blood O is not ideal for non-O recipients; packed O RBCs are used and AB is universal plasma donor." },
      C: { why: "AB red cells carry BOTH A and B antigens — AB is universal RBC recipient, not donor.", counter: "AB cells would be agglutinated by A, B or O recipients' plasma antibodies." },
      D: { why: "For red-cell transfusion the critical match is donor RBC antigen against recipient antibody.", counter: "Ignoring donor-cell antigens reverses the clinical rule and risks acute haemolysis." },
    },
    rule: "RBC compatibility: donor cell antigens vs recipient plasma antibodies (O cells = universal RBC donor). Plasma compatibility is the reverse (AB plasma = universal plasma donor).",
  },
  "bio-b12-12": {
    trapPerOption: {
      A: { why: "Swaps antiseptic and disinfectant, and injecting disinfectant would injure tissue.", counter: "Antiseptics (e.g. iodine/chlorhexidine) are formulated for skin/tissue; bench tops take disinfectants." },
      B: { why: "Pasteurization reduces vegetative pathogens in milk but is not absolute sterilization.", counter: "Bacterial endospores survive pasteurization; pressurized steam autoclaving is required to kill them." },
      C: { why: "Antibiotics target bacteria inside/on living hosts, not routine instrument surface disinfection.", counter: "Instruments are sterilized/disinfected physically or chemically; antibiotics are chemotherapeutic agents." },
    },
    rule: "Antiseptic → living tissue; disinfectant → inanimate surfaces; pasteurization ≠ sterilization; autoclave (121 °C moist heat) kills endospores.",
  },
  "bio-b07-01": {
    trapPerOption: {
      A: { why: "Mutation is random with respect to adaptive need — soot cannot order purposeful mutations.", counter: "Melanic alleles pre-dated pollution; soot changed bird predation, hence which variants survived." },
      B: { why: "Lamarckian use/acquired-colour inheritance is rejected; individual wing colour is not learned.", counter: "Weismann-type experiments and genetics show somatic changes are not inherited as alleles." },
      C: { why: "Two colour morphs interbreed within one species; polymorphism is not instant speciation.", counter: "Speciation requires reproductive isolation, not merely different wing phenotypes in one wood." },
    },
    rule: "Selection sorts existing heritable variation; it neither directs mutation nor automatically creates new species.",
  },
  "bio-b07-02": {
    trapPerOption: {
      A: { why: "An individual's genome is fixed at conception apart from mutation; it cannot 'evolve' a beak.", counter: "Deeper-beaked individuals leave more offspring, shifting population allele frequencies next generation." },
      C: { why: "Selection acts on whole organism phenotypes in their environment, not isolated gametes only.", counter: "Hard-seed cracking success of the adult finch determines reproductive success." },
      D: { why: "Population-level allele frequency change is the operational definition of microevolution.", counter: "Measuring beak/allele distributions across generations is precisely how evolution is detected." },
    },
    rule: "Individuals are selected; populations evolve (change in heritable allele frequencies across generations).",
  },
  "bio-b07-03": {
    trapPerOption: {
      A: { why: "Carrier heterozygotes (Aa) vastly outnumber affected aa when q < 0.5.", counter: "2pq = 0.48 vs q² = 0.16: carriers are three times as frequent as affected individuals." },
      B: { why: "0.40 is q (the recessive ALLELE frequency), not the heterozygote genotype frequency.", counter: "Carrier frequency multiplies p and q twice: 2 × 0.6 × 0.4 = 0.48." },
      D: { why: "p² = 0.36 is homozygous DOMINANT (AA) frequency, not heterozygous carriers.", counter: "Check p² + 2pq + q² = 0.36 + 0.48 + 0.16 = 1.00." },
    },
    rule: "Hardy–Weinberg: q² = affected recessive fraction → q → p = 1 − q → carriers = 2pq (never p² or q alone).",
  },
  "bio-b07-04": {
    trapPerOption: {
      B: { why: "No breeder is selecting show traits on a barren island; this is wild chance sampling.", counter: "Artificial selection is deliberate human choice, not random founder sampling error." },
      C: { why: "The colony is isolated after one storm — repeated mainland migration is absent, not ongoing.", counter: "Gene flow requires continued immigration; here a single founder event fixes the starting sample." },
      D: { why: "Hardy–Weinberg equilibrium assumes an infinitely large population with ZERO random drift.", counter: "Unpredictable generation-to-generation frequency change in a tiny colony violates H–W assumptions." },
    },
    rule: "Drift = chance allele-frequency fluctuation, maximal in small founder/bottleneck populations; equilibrium requires NO drift.",
  },
  "bio-b07-05": {
    trapPerOption: {
      A: { why: "Continued interbreeding via pollen prevents, rather than guarantees, reproductive isolation.", counter: "Allopatric speciation needs interrupted gene flow; seasonal pollen exchange keeps one gene pool linked." },
      C: { why: "Immigration usually INTRODUCES alleles and maintains variation rather than cloning populations.", counter: "Pollen outcrossing mixes genotypes sexually, preserving or increasing diversity." },
      D: { why: "Drift acts randomly and cannot systematically fix different alleles everywhere at once.", counter: "Ongoing gene flow counteracts the independent drift/selection needed for divergence." },
    },
    rule: "Gene flow (migration of pollen/gametes/individuals) homogenizes allele frequencies and opposes speciation.",
  },
  "bio-b07-06": {
    trapPerOption: {
      A: { why: "Whale flipper and human arm share humerus, radius, ulna and digits — classic homology.", counter: "Same tetrapod forelimb plan adapted to swimming vs manipulation = divergent homology." },
      B: { why: "Bat and cat forelimbs inherit the same mammalian bone plan despite flight vs walking.", counter: "Different functions built on shared ancestral bones are homologous, not analogous." },
      C: { why: "Seal and mole forelimbs retain homologous long bones from a common terrestrial ancestor.", counter: "Shared bone-by-bone correspondence signals common ancestry regardless of swimming/digging." },
    },
    rule: "Homologous = shared structural ancestry (divergent); analogous = shared function with independent origin (convergent).",
  },
  "bio-b07-07": {
    trapPerOption: {
      B: { why: "Whales never evolved walking legs for land locomotion from fish fins independently.", counter: "Fossil ancestors (e.g. Pakicetus/Ambulocetus) had weight-bearing legs; modern rudiments are homologous remnants." },
      C: { why: "Disuse (Lamarck) does not explain inherited pelvic bone rudiments passed through DNA.", counter: "Reduced bones are inherited developmental homologues, not acquired disuse effects." },
      D: { why: "Serial homology repeats similar units along one axis (vertebrae/limb segments), not a single reduced ancestral pelvis.", counter: "The comparison is across ancestors vs descendants (homology), not repeated serial segments." },
    },
    rule: "Vestigial organ = reduced homologue of a functional ancestral structure (whale pelvis, snake limbs, human coccyx).",
  },
  "bio-b07-08": {
    trapPerOption: {
      A: { why: "Colour divergence alone can be simple ecotypic variation within one interbreeding species.", counter: "Only failed gene exchange on reuniting proves speciation, not a statistically different mean colour." },
      B: { why: "Body size and a distinct mtDNA haplotype still allow fertile hybridization.", counter: "Many subspecies differ genetically/morphologically yet remain one biological species." },
      D: { why: "Free interbreeding with fertile offspring means gene flow resumes — they are still ONE species.", counter: "Panmixia on secondary contact directly falsifies completed speciation." },
    },
    rule: "Biological species concept: completion of speciation = intrinsic prezygotic or postzygotic reproductive isolation upon secondary contact.",
  },
  "bio-b07-09": {
    trapPerOption: {
      A: { why: "Drugs do not rewrite genomes purposefully toward survival; mutations are undirected.", counter: "Resistant plasmids existed before exposure in a few cells, as stated in the stem." },
      B: { why: "Acquired physiological effort is not inherited as a genetic resistance allele.", counter: "Lamarckian inheritance was refuted; resistance is transmitted vertically/horizontally as DNA." },
      C: { why: "Identical simultaneous mutation of all susceptible cells is vanishingly improbable.", counter: "The few pre-existing resistant cells simply out-reproduce dying susceptible cells." },
    },
    rule: "Antibiotic resistance demonstrates selection on pre-existing random heritable variants (mutation or plasmid transfer), not directed mutation.",
  },
  "bio-b07-10": {
    trapPerOption: {
      B: { why: "A single membrane with no DNA assembled de novo by Golgi would contradict endosymbiosis.", counter: "Both organelles are semi-autonomous with genomes and an inner bacterial-like plus outer host-derived membrane." },
      C: { why: "Linear histone-packed chromosomes and only 80S ribosomes describe the NUCLEUS, not these organelles.", counter: "Organellar ribosomes are bacterial-type 70S and genomes are typically circular." },
      D: { why: "Chloroplasts occur in plants/algae, not animal cells, and the ancestors were bacteria, not fungi.", counter: "Mitochondria derive from α-proteobacteria and chloroplasts from cyanobacteria." },
    },
    rule: "Endosymbiosis signatures: own circular DNA, 70S ribosomes, double membrane and binary fission in mitochondria/chloroplasts.",
  },
  "bio-b07-11": {
    trapPerOption: {
      A: { why: "Neo-Darwinism explicitly INTEGRATES Mendelian particulate inheritance and rejects acquired-character inheritance.", counter: "Population genetics is built on Mendelian alleles and Hardy–Weinberg reasoning." },
      B: { why: "De Vriesian/Darwinian mutations are undirected, not aimed at future environmental needs.", counter: "Selection is non-random, but the origin of variation is random with respect to utility." },
      D: { why: "Large single mutations rarely build complex adaptations outright; selection shapes variation over generations.", counter: "Gradual allele-frequency change plus occasional macromutations is filtered by selection and drift." },
    },
    rule: "Modern synthesis = Mendelian genetics + random mutation/recombination + selection, drift and gene flow on populations.",
  },
  "bio-b07-12": {
    trapPerOption: {
      A: { why: "Archaeopteryx is extinct and anatomically intermediate, not an unchanged 'living fossil'.", counter: "Its mosaic of reptilian and avian characters is direct evidence of evolutionary transition." },
      C: { why: "Evolution runs from theropod dinosaurs TOWARD birds, not modern sparrows turning into dinosaurs.", counter: "Birds are living theropod descendants; the arrow of descent is reptile-like → bird." },
      D: { why: "Feathers and skeletal features are homologous evolutionary characters, not irrelevant analogy.", counter: "Shared skeletal and integumentary traits document common ancestry and descent with modification." },
    },
    rule: "Transitional (mosaic) fossils mix ancestral and derived traits — Archaeopteryx links theropod reptiles and birds.",
  },
  "bio-b16-01": {
    trapPerOption: {
      A: { why: "DNA has a sugar-phosphate backbone, not amino-acid peptide bonds, and nucleotides are not released singly.", counter: "EcoRI cleaves between G and A within GAATTC, yielding two fragments with 5′-AATT overhangs." },
      C: { why: "Separating strands by breaking base-pair H-bonds is denaturation (heat/alkali/helicase), not restriction digestion.", counter: "Restriction enzymes cut covalent bonds on EACH strand while leaving complementary overhangs intact." },
      D: { why: "Joining DNA molecules is DNA ligase activity, the opposite of a restriction cut.", counter: "EcoRI is an endonuclease (cutter); ligase seals recombinant junctions afterwards." },
    },
    rule: "Restriction endonucleases cut phosphodiester backbones at specific palindromic sites; staggered cuts → sticky ends.",
  },
  "bio-b16-02": {
    trapPerOption: {
      B: { why: "Amplifying DNA into thousands of copies is PCR with a thermostable polymerase and primers.", counter: "Ligation joins existing fragments; it does not replicate the plasmid in vitro." },
      C: { why: "Transcription requires RNA polymerase, NTPs and a promoter — not DNA ligase.", counter: "Ligase acts on DNA backbone phosphodiester bonds, not RNA synthesis." },
      D: { why: "Cutting palindromic sites is restriction-endonuclease action and would undo the cloning.", counter: "Ligase's role after annealing is sealing, not restriction cleavage." },
    },
    rule: "Annealed sticky ends are H-bonded only; ligase covalently seals 3′-OH to 5′-phosphate backbone nicks.",
  },
  "bio-b16-03": {
    trapPerOption: {
      A: { why: "Linear addition (2 per cycle → 20) ignores that every new duplex also becomes a template next cycle.", counter: "Track it: 1 → 2 → 4 → 8 … after 10 cycles = 2¹⁰ = 1,024." },
      B: { why: "n² = 100 is quadratic growth, whereas template doubling is geometric (base 2).", counter: "Doubling 10 times gives 1,024, far exceeding 100; 2²⁰ ≈ 1.05 million after 20 cycles." },
      C: { why: "512 = 2⁹ counts only nine doublings from one starting duplex.", counter: "Start at cycle 0 = 1 = 2⁰, so cycle 10 must be 2¹⁰ = 1,024." },
    },
    rule: "Ideal PCR is exponential: copies = initial targets × 2ⁿ after n cycles.",
  },
  "bio-b16-04": {
    trapPerOption: {
      A: { why: "94 °C melts duplex DNA rather than ligating plasmids, and PCR makes DNA, never translated protein.", counter: "Taq is a DNA polymerase, not a ligase or ribosome; 72 °C is DNA extension." },
      B: { why: "Speed is irrelevant; human polymerase would denature irreversibly at 94 °C, and melting breaks H-bonds not backbone bonds.", counter: "Strand separation disrupts hydrogen bonding only, preserving covalent phosphodiester backbones for re-annealing." },
      D: { why: "Reverse transcription uses reverse transcriptase on mRNA; PCR amplifies DNA with repeated high-heat cycles.", counter: "Taq comes from hot-spring Thermus aquaticus precisely to survive repeated ~94 °C denaturation." },
    },
    rule: "PCR order: denature ~94 °C → anneal primers ~50–60 °C → extend ~72 °C with thermostable Taq polymerase.",
  },
  "bio-b16-05": {
    trapPerOption: {
      A: { why: "Including every intron would block correct bacterial translation, not help it.", counter: "E. coli lacks spliceosomes; genomic pre-mRNA introns would remain and scramble the insulin reading frame." },
      B: { why: "Pancreatic mRNA/cDNA carries no bacterial ori or antibiotic marker — those come from the cloning vector.", counter: "Vector backbone supplies replication origin and selectable marker; insert supplies only coding sequence." },
      C: { why: "cDNA is double-stranded DNA made FROM mRNA, not directly translated single-stranded RNA.", counter: "Reverse transcriptase synthesizes complementary DNA that is then cloned and transcribed in bacteria." },
    },
    rule: "Bacteria cannot splice eukaryotic introns → express intron-free cDNA copied from mature mRNA by reverse transcriptase.",
  },
  "bio-b16-06": {
    trapPerOption: {
      A: { why: "CaCl₂/heat shock does not cut plasmids or force chromosomal integration in standard E. coli cloning.", counter: "Circular plasmid enters intact and replicates episomally using its own ori." },
      B: { why: "Selection is designed to KILL non-transformants and keep plasmid-bearing cells alive.", counter: "Cells with the plasmid's resistance gene survive antibiotic plates — the reverse of this claim." },
      D: { why: "Bacteria take up plasmid DNA directly; no reverse transcription of plasmid DNA into mRNA occurs.", counter: "Reverse transcriptase makes DNA from RNA templates and is irrelevant to competence." },
    },
    rule: "Competence: cold Ca²⁺ + brief ~42 °C heat shock promotes plasmid uptake; marker antibiotic then selects transformants.",
  },
  "bio-b16-07": {
    trapPerOption: {
      B: { why: "The bacterium transfers DNA (T-DNA), not preformed human insulin protein into chloroplasts.", counter: "Transgenic plants express the introduced gene themselves after nuclear integration." },
      C: { why: "PCR is an in-vitro thermal-cycling technique, not something Agrobacterium performs in vacuoles.", counter: "Its natural mechanism is interkingdom DNA transfer mediated by virulence proteins." },
      D: { why: "Agrobacterium causes crown gall via T-DNA, not soil sterilization by restriction-enzyme secretion.", counter: "Disarmed vectors retain transfer machinery while disease genes are removed." },
    },
    rule: "Agrobacterium Ti plasmid vir genes transfer T-DNA into the plant genome; disarm oncogenes, insert desired transgene.",
  },
  "bio-b16-08": {
    trapPerOption: {
      A: { why: "Negatively charged DNA is repelled by the cathode and attracted to the positive anode.", counter: "Loading wells sit at the cathode (−) end and bands migrate toward the anode (+)." },
      C: { why: "Charge-to-mass ratio is essentially constant per base pair, so total charge does not make larger DNA faster.", counter: "Frictional sieving dominates: 3,000 bp threads pores slower and stays nearer the well." },
      D: { why: "Gel migration depends on the electric field and buffer ions, never on adding DNA ligase.", counter: "Ligase joins DNA strands; it plays no role in electrophoretic mobility." },
    },
    rule: "DNA is anionic (phosphate backbone) → moves to anode (+); gel matrix sieves so SMALLER fragments migrate farther.",
  },
  "bio-b16-09": {
    trapPerOption: {
      A: { why: "Cutting all DNA with EcoRI describes restriction digestion, not probe-based colony identification.", counter: "The probe is a labelled single strand that anneals only to its complement in the positive clone." },
      B: { why: "Ligating every colony's plasmids together would destroy clone identity rather than locate one gene.", counter: "Hybridization specificity — not ligation — reveals the single labelled positive colony." },
      D: { why: "Reverse transcriptase synthesizes cDNA from RNA; it does not digest non-target mRNA to mark clones.", counter: "RNase/H treatment and washing remove unbound probe; signal persists only where complement exists." },
    },
    rule: "A labelled probe detects targets by sequence-specific complementary base pairing (hybridization) followed by washing/detection.",
  },
  "bio-b16-10": {
    trapPerOption: {
      A: { why: "Unrelated humans differ at many STR repeat counts; only monozygotic twins share essentially all.", counter: "High polymorphism across multiple loci is exactly what gives profiling its discriminating power." },
      B: { why: "Radiometric dating uses isotope decay (e.g. ¹⁴C), not STR repeat inheritance.", counter: "STR analysis compares repeat alleles between individuals, not sample age." },
      C: { why: "Each locus has TWO alleles per child — one from EACH biological parent, not both from the father.", counter: "After subtracting maternal bands, every remaining paternal band must match the alleged father." },
    },
    rule: "STR/VNTR profiling uses highly polymorphic Mendelian repeat alleles: one maternal + one paternal allele per locus.",
  },
  "bio-b16-11": {
    trapPerOption: {
      A: { why: "Airway epithelial correction never edits testicular germ cells, so children are not automatically cured.", counter: "Only germline (sperm/egg/embryo) editing is heritable; somatic CFTR delivery stays in treated tissue." },
      C: { why: "Delivery targets the affected tissue/cell type, not every chromosome of every body cell at once.", counter: "SCID therapy can succeed by correcting a subset of haematopoietic stem/lymphoid cells ex vivo." },
      D: { why: "Treating an existing patient's airway with liposomes is somatic therapy, not embryo germline editing.", counter: "Germline engineering edits gametes/embryos before development; CF liposome trials treat born patients." },
    },
    rule: "Somatic gene therapy modifies body cells (CF airway via liposomes; SCID haematopoietic cells) and is NOT passed to offspring.",
  },
  "bio-b16-12": {
    trapPerOption: {
      B: { why: "Regeneration from isolated phloem cells proves differentiated somatic cells ALSO retain the full genome.", counter: "Every somatic nucleus kept the complete carrot gene set needed to rebuild roots, stems and flowers." },
      C: { why: "No Agrobacterium or foreign bacterial DNA was needed for Steward's classic regeneration.", counter: "Cells dedifferentiated into callus and redifferentiated using their own carrot genome plus nutrients/hormones." },
      D: { why: "Dedifferentiation into callus does not strip away all chromosomes; that would make regeneration impossible.", counter: "Totipotency depends on retaining the entire chromosome complement while changing gene expression." },
    },
    rule: "Steward's carrot experiment = somatic-cell totipotency; tissue culture + auxin/cytokinin regenerates whole clonal plants.",
  },
  "phy-p15-01": {
    trapPerOption: {
      A: { why: "n² scales the orbit RADIUS r_n = n²r₁, not the angular momentum.", counter: "L_n = nh/(2π) gives L₃ = 3L₁; 9L₁ would confuse r₃ = 9r₁ with L₃." },
      B: { why: "Outer electrons still carry angular momentum, and it grows with n rather than shrinking to L₁/3.", counter: "Quantization mvr = nh/(2π) fixes L₃/L₁ = 3, never a fraction below L₁." },
      D: { why: "The ground state is not the only orbit with angular momentum; every allowed n has L_n = nħ.", counter: "For n = 3, ħ multiplies by 3, so L₃ = 3ħ ≠ 0." },
    },
    rule: "Bohr: L_n = nħ ∝ n (radii ∝ n²); stationary states are postulated non-radiating despite centripetal acceleration.",
  },
  "phy-p15-02": {
    trapPerOption: {
      B: { why: "4r₁ forgets the 1/Z nuclear-charge shrinkage of He⁺ relative to hydrogen.", counter: "For He⁺ (Z = 2) at n = 2, n²/Z = 4/2 = 2, half of hydrogen's 4r₁." },
      C: { why: "Charge divides r by Z (first power), while n²/Z = 2 actually ENLARGES the ground radius twofold.", counter: "Z² scales energy E_n, not radius; r₂(He⁺) = 2r₁, not r₁/2." },
      D: { why: "Multiplying by Z instead of dividing would make a heavier nucleus expand the orbit.", counter: "Stronger +2e nuclear attraction pulls the electron inward: divide n² by Z → 2r₁." },
    },
    rule: "Hydrogen-like Bohr radius: r_n = (n²/Z) r₁ — substitute BOTH principal quantum number and nuclear charge.",
  },
  "phy-p15-03": {
    trapPerOption: {
      A: { why: "3.40 eV is the binding energy OF n = 2 (or its ionization energy from n = 2), not the n = 1 → 2 gap.", counter: "From −13.6 eV to −3.40 eV requires 10.2 eV; 3.40 eV cannot even lift the electron halfway there." },
      B: { why: "13.6 eV removes the electron completely to infinity (ionization), overshooting first excitation.", counter: "Minimum excitation stops at n = 2: ΔE = 10.2 eV, less than the 13.6 eV ionization threshold." },
      C: { why: "Halving 13.6 eV has no basis in E_n = −13.6/n²; use the actual level difference.", counter: "E₂ − E₁ = −13.6(1/4 − 1) = 13.6 × 3/4 = 10.2 eV." },
    },
    rule: "Excitation energy = ΔE between the two bound levels; ionization energy = lift to E∞ = 0.",
  },
  "phy-p15-04": {
    trapPerOption: {
      A: { why: "13.6 eV/13.6 V applies only when starting in the ground state n = 1.", counter: "Starting already at E₂ = −3.40 eV, only 3.40 eV remains to reach E = 0." },
      C: { why: "10.2 eV is the n = 1 → n = 2 excitation gap, which was already supplied to reach n = 2.", counter: "Subtracting that already-spent energy from 13.6 eV leaves 3.40 eV to ionize." },
      D: { why: "1.51 eV is the binding energy of n = 3 (13.6/9), not the stated n = 2 state.", counter: "For n = 2, n² = 4 so 13.6/4 = 3.40 eV, not 13.6/9." },
    },
    rule: "Excitation potential vs ionization potential always depend on the STARTING level specified in the stem.",
  },
  "phy-p15-05": {
    trapPerOption: {
      B: { why: "0.66 eV / 1875 nm is the 4 → 3 Paschen gap (1/9 − 1/16), not the 3 → 2 Balmer Hα line.", counter: "For 3 → 2 use 1/4 − 1/9 = 5/36 → 1.89 eV and ≈656 nm red." },
      C: { why: "10.2 eV / 122 nm is the 2 → 1 Lyman-α ultraviolet transition, not a transition ending on n = 2.", counter: "Balmer lines terminate on n = 2; Hα is 3 → 2 in the visible red." },
      D: { why: "3.40 eV / 365 nm is the Balmer series LIMIT (∞ → 2), and it is not a Lyman line at all.", counter: "The finite 3 → 2 drop is smaller (1.89 eV) and therefore longer-wavelength (656 nm)." },
    },
    rule: "Emission: ΔE = 13.6(1/n_f² − 1/n_i²) with n_i > n_f; λ = hc/ΔE using hc ≈ 1240 eV·nm.",
  },
  "phy-p15-06": {
    trapPerOption: {
      A: { why: "2 → 1 belongs to the Lyman series (n_f = 1), not Balmer (n_f = 2).", counter: "Balmer transitions must END at n = 2; the limiting start is n = ∞, giving 3.40 eV." },
      B: { why: "3 → 2 is Hα, the LONGEST-wavelength (smallest-gap) Balmer line — the opposite end of the series.", counter: "Series limit maximizes the gap to n = 2: ∞ → 2 = 3.40 eV, not 1.89 eV." },
      D: { why: "∞ → 1 (13.6 eV) is the LYMAN series limit at ≈91.2 nm.", counter: "Changing n_f from 1 to 2 changes both the series name and the limit energy to 3.40 eV." },
    },
    rule: "A series limit comes from n_i = ∞ down to that series' fixed final level n_f, giving its maximum ΔE / shortest λ.",
  },
  "phy-p15-07": {
    trapPerOption: {
      A: { why: "Lyman lines terminate on n = 1 (ground state), not n = 3.", counter: "Ending on n = 3 with smaller gaps than Lyman puts the photon in Paschen infrared." },
      C: { why: "Balmer transitions terminate on n = 2, not n = 3.", counter: "Use n_f = 3 → Paschen; n_f = 2 would be Balmer." },
      D: { why: "Brackett ends on n = 4 and lies in infrared, not X-rays; n = 3 is the M shell, not K.", counter: "K shell is n = 1; an n_f = 3 atomic hydrogen transition is Paschen IR." },
    },
    rule: "Series are named by the LOWER (final) quantum number: 1 Lyman UV, 2 Balmer visible, 3 Paschen IR, 4 Brackett IR.",
  },
  "phy-p15-08": {
    trapPerOption: {
      A: { why: "Counting one line per orbit (4) misses cascades such as 4 → 2 → 1 or 4 → 3 → 1.", counter: "List all pairs among {1,2,3,4}: six energy gaps → six wavelengths." },
      B: { why: "Restricting every electron to a single direct n = 4 → 1 jump would give only ONE wavelength, not three.", counter: "Many atoms take intermediate routes (4→3, 3→2, 2→1, etc.), producing 4×3/2 = 6 lines." },
      C: { why: "2n = 8 is not the pair-counting formula and counts non-existent transitions.", counter: "Combinations of 4 levels taken 2 at a time = C(4,2) = 6." },
    },
    rule: "For an ensemble excited to level n, maximum distinct emission lines = n(n − 1)/2 (all pairs); one atom follows one cascade.",
  },
  "phy-p15-09": {
    trapPerOption: {
      A: { why: "A cool gas illuminated by an external continuum does not produce an emission-line spectrum on black.", counter: "It subtracts specific wavelengths from the transmitted continuum → dark absorption lines at the SAME λ." },
      C: { why: "Hydrogen has many allowed transitions (Lyman, Balmer…), not a single 656 nm absorption only.", counter: "Every thermally/collisionally accessible upward transition removes its own matching wavelength." },
      D: { why: "Atoms absorb selectively at resonant ΔE = hf, not uniformly across all wavelengths.", counter: "Non-resonant photons pass through, preserving the continuous background between dark lines." },
    },
    rule: "Kirchhoff/Fraunhofer: cool gas absorbs exactly the discrete photon energies it can emit, leaving dark lines on a continuum.",
  },
  "phy-p15-10": {
    trapPerOption: {
      A: { why: "12.5 eV is below the 13.6 eV ionization threshold, and bound excitations also occur.", counter: "Both 10.2 eV and 12.09 eV excitations are energetically affordable without freeing the atomic electron." },
      B: { why: "Reaching n = 4 requires 12.75 eV per atom, exceeding each projectile's 12.5 eV.", counter: "Energy conservation caps excitation at gaps ≤ 12.5 eV: n = 2 and n = 3 only." },
      C: { why: "Exact-energy matching is the PHOTON absorption rule, not the electron-collision rule.", counter: "A 12.5 eV electron can deposit 10.2 eV (leaving 2.3 eV KE) or 12.09 eV (leaving 0.41 eV KE)." },
    },
    rule: "Electron impact can transfer PART of its KE (leftover stays with projectile); photons must match ΔE exactly.",
  },
  "phy-p15-11": {
    trapPerOption: {
      B: { why: "∞ → 1 has the LARGEST Lyman gap (13.6 eV) and therefore the SHORTEST wavelength (series limit).", counter: "λ ∝ 1/ΔE: minimum ΔE (2 → 1 = 10.2 eV) gives maximum λ ≈ 122 nm." },
      C: { why: "3 → 2 terminates on n = 2, so it is Balmer Hα and not a Lyman line at all.", counter: "Lyman requires n_f = 1; of those, 2 → 1 has the smallest energy drop." },
      D: { why: "4 → 3 is a Paschen (n_f = 3) infrared transition, outside the Lyman series.", counter: "Restrict to n_f = 1 candidates, then pick the smallest ΔE = 2 → 1." },
    },
    rule: "Longest wavelength = smallest ΔE; within a series ending on n_f, the nearest upper level n_f + 1 gives the smallest drop.",
  },
  "phy-p15-12": {
    trapPerOption: {
      A: { why: "He⁺ has nuclear charge +2e versus hydrogen's +1e, so binding cannot be identical.", counter: "Insert Z = 2: E₁ = −13.6 × 4 = −54.4 eV, four times hydrogen's binding." },
      B: { why: "27.2 eV doubles 13.6 linearly (Z), missing the Z² dependence of Bohr energies.", counter: "Energy comes from Coulomb Z and reduced orbit 1/Z together → factor Z² = 4 → 54.4 eV." },
      D: { why: "Stronger nuclear charge INCREASES binding magnitude; it never weakens it to 6.8 eV.", counter: "E₁ becomes more negative (−54.4 eV), so more energy is required to ionize." },
    },
    rule: "Bohr energy scales with Z²: E_n = −13.6 Z²/n² eV, while radius scales as n²/Z.",
  },
  "phy-p14-01": {
    trapPerOption: {
      B: { why: "Einstein dispensed with a privileged ether rest frame and Galilean addition for light.", counter: "Michelson–Morley and Maxwell invariance motivate frame-independent c for every inertial observer." },
      C: { why: "c is invariant for the OBSERVER as well as independent of source motion, not source-locked.", counter: "Velocity addition u′ = (u − v)/(1 − uv/c²) preserves c between frames." },
      D: { why: "Absolute time/length is Newtonian; relativity makes Δt and L frame-dependent.", counter: "Time dilation and length contraction are direct consequences of the two postulates." },
    },
    rule: "Special relativity = (1) same laws in all inertial frames + (2) invariant vacuum c; space/time transform instead of c.",
  },
  "phy-p14-02": {
    trapPerOption: {
      A: { why: "1.6 μs divides by γ, implying the moving clock runs FAST in the lab frame.", counter: "Moving clocks run slow: Δt = 1.25 × 2.0 = 2.5 μs, not 2.0/1.25." },
      B: { why: "τ₀ = 2.0 μs is invariant only as the REST-frame value; the coordinate interval differs in the lab.", counter: "Lab clocks measure γτ₀ = 2.5 μs even though the intrinsic decay law is unchanged." },
      D: { why: "Lifetime dilates by one factor of γ (first power), not γ².", counter: "Δt = γτ₀ = 2.5 μs; γ² appears in other combinations, not simple time dilation." },
    },
    rule: "Time dilation: lab interval Δt = γτ₀ (γ ≥ 1); proper lifetime τ₀ is measured in the particle's rest frame.",
  },
  "phy-p14-03": {
    trapPerOption: {
      A: { why: "Moving rods CONTRACT (L ≤ L₀), never elongate to γL₀ = 200 m.", counter: "1/γ = 0.60 multiplies L₀: 120 × 0.60 = 72 m as measured from Earth." },
      C: { why: "Parallel length DOES contract; only perpendicular dimensions stay unchanged.", counter: "Along the velocity, L = L₀√(1 − v²/c²) = 72 m ≠ 120 m." },
      D: { why: "96 m omits the square root in √(1 − v²/c²), giving 1 − 0.64 = 0.36? or wrong factor 0.8.", counter: "Correct Lorentz factor at 0.8c is 1/γ = 0.60, so L = 72 m, not L₀(1 − v/c) = 24 or 96 m." },
    },
    rule: "Length contraction: L = L₀/γ along motion only (proper length L₀ in the object's rest frame is longest).",
  },
  "phy-p14-04": {
    trapPerOption: {
      A: { why: "No frame is universally stationary, and Earth measures a LONGER interval for the astronaut's moving watch.", counter: "Earth is not an absolute rest frame; between the astronaut's co-located ticks her own clock records τ." },
      B: { why: "Proper time is defined by co-location of events in ONE frame, not universally equal measured intervals.", counter: "Only the wristwatch frame has both ticks at the same position; Earth measures γτ > τ." },
      C: { why: "The astronaut does record proper time, but moving clocks run SLOW, so her interval is the SHORTEST.", counter: "Δτ = Δt_Earth/γ < Δt_Earth; she ages less between the two readings, not more." },
    },
    rule: "Proper time = single clock present at BOTH events (shortest interval); other frames use two synchronized clocks and measure more.",
  },
  "phy-p14-05": {
    trapPerOption: {
      A: { why: "½mc² is not a rest-energy formula (the ½ belongs to low-speed kinetic energy ½mv²).", counter: "E₀ = mc² gives 0.002 × 9×10¹⁶ = 1.8×10¹⁴ J without any factor of ½." },
      B: { why: "mc has units kg·m·s⁻¹ (momentum), not joules, and understates c² by a factor of c.", counter: "Dimensional check requires m × c² = kg·m²·s⁻² = J." },
      D: { why: "2mc² double-counts the pellet's rest mass-energy for no physical reason.", counter: "A single stationary 2 g mass has E₀ = mc² = 1.8×10¹⁴ J; 2mc² would correspond to 4 g." },
    },
    rule: "Rest energy E₀ = mc² (c² = 9.0 × 10¹⁶ m²·s⁻²); always convert grams to kilograms first.",
  },
  "phy-p14-06": {
    trapPerOption: {
      A: { why: "Classical ½mv² UNDER-estimates high-speed KE (0.18 vs 0.25 mc²), never overestimates here.", counter: "Newtonian mechanics misses the growing inertia γm, so it predicts less than the true 0.25mc²." },
      C: { why: "1.25 mc² is TOTAL energy γmc², which includes rest energy mc²; KE must subtract mc².", counter: "KE = γmc² − mc² = 0.25mc²; calling total energy kinetic violates KE = 0 at v = 0." },
      D: { why: "Neither value matches the definitions: ½m(0.6c)² = 0.18mc² and (γ − 1)mc² = 0.25mc².", counter: "Compute both explicitly rather than equating v/c with KE/mc²." },
    },
    rule: "Relativistic KE = (γ − 1)mc²; total E = γmc²; ½mv² is only the v ≪ c limit.",
  },
  "phy-p14-07": {
    trapPerOption: {
      A: { why: "No finite magnet or charge supplies infinite energy; the barrier is relativistic, not engineering budget.", counter: "Larger accelerators approach c asymptotically (LHC protons reach γ in the thousands, still v < c)." },
      B: { why: "Protons are not annihilated into photons merely by accelerating them toward c.", counter: "Their energy and relativistic inertia grow while rest mass identity is preserved in the lab." },
      C: { why: "Light is central to relativity and obeys the same Lorentz velocity transformation, not Galilean addition.", counter: "Invariance of c is a postulate; massive bodies approach but cannot reach that invariant speed." },
    },
    rule: "For m₀ > 0, E = γm₀c² → ∞ as v → c; zero-rest-mass photons travel at c with E = pc.",
  },
  "phy-p14-08": {
    trapPerOption: {
      B: { why: "θ = 90° gives 1 − cos 90° = 1 (one Compton wavelength), not the maximum factor 2.", counter: "Backscattering θ = 180° makes 1 − cos θ = 2 → Δλ_max = 4.86 pm." },
      C: { why: "At θ = 180°, cos θ = −1 maximizes energy transfer; zero shift occurs at θ = 0° (no scattering).", counter: "Substitute θ = 180°: Δλ = 2h/(m_ec), the largest possible shift." },
      D: { why: "At θ = 0° (forward), 1 − cos 0° = 0 so Δλ = 0 regardless of frequency.", counter: "Compton shift depends on angle and m_e only; increasing frequency changes photon energy, not Δλ_max." },
    },
    rule: "Compton Δλ = λ_C(1 − cos θ) with λ_C = h/(m_ec) ≈ 2.43 pm; maximum at θ = 180° → 2λ_C, independent of incident λ.",
  },
  "phy-p14-09": {
    trapPerOption: {
      A: { why: "Fluorescence re-emission does not produce the angle-dependent Δλ = λ_C(1 − cos θ) law.", counter: "The measured shift depends only on θ and electron mass — the signature of elastic photon–electron scattering." },
      B: { why: "Light travels at c in graphite as in vacuum phase-front sense aside; wavelength stretching is energy loss, not slower c.", counter: "Scattered photons still move at c with lower f = c/λ′ after transferring energy to the electron." },
      D: { why: "Neutron emission is nuclear and irrelevant to X-ray electronic Compton scattering.", counter: "Energy–momentum conservation between photon (p = h/λ) and recoiling electron predicts the exact shift." },
    },
    rule: "Compton scattering = particle-like photon–electron collision conserving E and p; recoil electron takes energy → λ′ > λ.",
  },
  "phy-p14-10": {
    trapPerOption: {
      A: { why: "A blackbody is an ideal absorber AND emitter; reflecting all UV would not produce the measured thermal spectrum.", counter: "Experiment shows finite UV emission peaking by Wien's law — explained by quantized emission, not total reflection." },
      C: { why: "Continuous frequency-independent classical waves are precisely what led to the divergent Rayleigh–Jeans prediction.", counter: "Equipartition assigning kT to every classical mode caused the catastrophe that quantization removed." },
      D: { why: "Allowing arbitrarily tiny continuous energy amounts restores the classical divergence.", counter: "Restricting exchanges to integer multiples of hf changes the statistical weight of high-frequency modes." },
    },
    rule: "Planck quantized oscillator energy E = nhf; high-f modes are thermally suppressed, curing the UV catastrophe.",
  },
  "phy-p14-11": {
    trapPerOption: {
      A: { why: "The bound is on the PRODUCT: reducing Δx by 10 raises, not lowers, the minimum Δp_x tenfold.", counter: "If Δx′ = Δx/10, then Δp_x′ ≥ ħ/(2Δx′) = 10 × ħ/(2Δx)." },
      B: { why: "Even perfect instruments cannot beat ħ/2; it is not a calibration constant independent of Δx.", counter: "A narrower wavepacket in x is a broader superposition of de Broglie momenta by Fourier analysis." },
      C: { why: "Sharper position makes momentum LESS certain, never exactly zero uncertainty.", counter: "Δp_x → 0 with finite Δx would violate Δx Δp_x ≥ ħ/2 immediately." },
    },
    rule: "Uncertainty principle: Δx Δp_x ≥ ħ/2 — squeezing Δx necessarily widens Δp_x (intrinsic wavepacket property).",
  },
  "phy-p14-12": {
    trapPerOption: {
      B: { why: "The nucleus does not donate a positron; the pair is created from photon energy and 2 rest masses cost 1.02 MeV.", counter: "0.511 MeV could create at most ONE rest mass, violating pair charge conservation and energy balance." },
      C: { why: "Photons do not undergo fission, and the threshold is fixed by 2m_ec² = 1.02 MeV, not an arbitrary 2.0 MeV.", counter: "Minimum energy equals combined electron + positron rest energy, 0.511 × 2 MeV." },
      D: { why: "Charge is conserved by creating e⁻ and e⁺ (net zero) without nuclear absorption; visible ~eV photons are far too weak.", counter: "Two rest masses require ≥1.02 MeV (λ ≤ 1.21 pm), and the nucleus carries recoil momentum." },
    },
    rule: "Pair production needs E_γ ≥ 2m_ec² = 1.02 MeV AND a recoiling nucleus to conserve linear momentum.",
  },
};
