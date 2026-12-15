// Per-option distractor autopsies for Batch t5-batch4-depth (60 original items).
// Generated from the same records as the bank to lock trap letters to keys.

import type { DistractorAutopsy } from "./distractor-autopsies.ts"

export const BATCH4_OWN_DEPTH_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "bio-b01-01": {
    "trapPerOption": {
      "A": {
        "why": "This confuses sensitivity to lipid solvent with absence of a capsid.",
        "counter": "Both viruses have capsids; the solvent specifically disrupts lipid envelopes."
      },
      "B": {
        "why": "The stem identifies Q as an RNA virus, not an infectious protein.",
        "counter": "A prion has no RNA genome and does not possess an icosahedral viral capsid."
      },
      "D": {
        "why": "This invents a lipid genome core and contradicts the stated RNA genomes.",
        "counter": "Viral RNA lies within the nucleocapsid; any envelope surrounds that structure."
      }
    },
    "rule": "Lipid-solvent sensitivity points to an envelope; the capsid itself is protein, not lipid."
  },
  "bio-b01-02": {
    "trapPerOption": {
      "B": {
        "why": "The eclipse phase is an intracellular assembly interval, not stable inheritance over generations.",
        "counter": "Lysogeny preserves phage DNA without producing lysis at every cell division."
      },
      "C": {
        "why": "Viroids are naked plant-pathogenic RNAs, not integrated bacterial phage DNA.",
        "counter": "Integrated temperate-phage DNA is called a prophage."
      },
      "D": {
        "why": "The phage genome is explicitly integrated at a chromosomal site.",
        "counter": "Some prophages can exist extrachromosomally, but integration here demonstrates lysogeny."
      }
    },
    "rule": "Integrated phage DNA + no immediate lysis = prophage in a lysogenic bacterium."
  },
  "bio-b01-03": {
    "trapPerOption": {
      "A": {
        "why": "This reverses both macromolecular compositions and host ranges.",
        "counter": "Prions are infectious proteins; viroids are small infectious plant RNAs."
      },
      "B": {
        "why": "Nuclease resistance of P and protease resistance of V exclude this pair.",
        "counter": "A DNA virus would be vulnerable to the appropriate nuclease after disruption."
      },
      "C": {
        "why": "Both alternatives are cellular or nucleoprotein entities with essential nucleic acids.",
        "counter": "P’s protein-only infectivity identifies a prion, while V is naked plant RNA."
      }
    },
    "rule": "Protease-sensitive/nuclease-resistant = prion; RNase-sensitive plant agent = viroid."
  },
  "bio-b01-04": {
    "trapPerOption": {
      "A": {
        "why": "An envelope is a host-derived lipid bilayer, and peptidoglycan is bacterial wall material.",
        "counter": "The repeating protein coat of a virus is its capsid."
      },
      "C": {
        "why": "A nucleoid is a cellular DNA region and ribosomes are translation machinery.",
        "counter": "Virions do not organise their capsid from ribosomal subunits."
      },
      "D": {
        "why": "A prophage is integrated phage DNA, not the external protein shell.",
        "counter": "Reverse transcriptase is an enzyme, not a repeating structural capsid subunit."
      }
    },
    "rule": "Capsomeres build the capsid; capsid + genome = nucleocapsid."
  },
  "bio-b01-05": {
    "trapPerOption": {
      "B": {
        "why": "Viruses have no ribosomes on an envelope or elsewhere in the virion.",
        "counter": "Entry specificity begins with attachment-receptor binding, before viral translation."
      },
      "C": {
        "why": "Human cells do not have peptidoglycan, and viral capsids do not synthesise it.",
        "counter": "Host range at entry depends on compatible receptors and attachment proteins."
      },
      "D": {
        "why": "Intact virions do not infect cells simply by random nuclear-pore diffusion.",
        "counter": "Receptor-mediated attachment and entry precede any later nuclear transport."
      }
    },
    "rule": "Tropism at entry starts with viral attachment protein ↔ host receptor specificity."
  },
  "bio-b01-06": {
    "trapPerOption": {
      "A": {
        "why": "Penetration has already occurred and intracellular phage macromolecules are present.",
        "counter": "Adsorption precedes entry and biosynthesis."
      },
      "B": {
        "why": "A one-step lytic growth experiment need not involve a prophage at all.",
        "counter": "Temporary absence of detectable virions during synthesis defines eclipse, not permanent lysogeny."
      },
      "D": {
        "why": "Artificially disrupted cells would release intracellular virions if maturation were complete.",
        "counter": "No recoverable infectious particles means maturation and release have not yet occurred."
      }
    },
    "rule": "Eclipse = intracellular viral synthesis before assembly of detectable infectious virions."
  },
  "bio-b01-07": {
    "trapPerOption": {
      "A": {
        "why": "Capsids are protein coats and are never converted into bacterial wall material.",
        "counter": "The missing requirement is living host-cell machinery, not a special agar ingredient."
      },
      "C": {
        "why": "Many viruses tolerate oxygen and can be propagated in aerobic cell cultures.",
        "counter": "Obligate intracellular dependence, not universal oxygen sensitivity, explains the result."
      },
      "D": {
        "why": "Every infectious virus carries a DNA or RNA genome in its virion.",
        "counter": "Host cells supply replication machinery and energy, not the virus’s missing genome."
      }
    },
    "rule": "No living host cells → no viral replication, regardless of how rich the nutrient medium is."
  },
  "bio-b01-08": {
    "trapPerOption": {
      "A": {
        "why": "Positive-sense RNA is not reverse-transcribed or integrated merely because it is RNA.",
        "counter": "Its decisive feature is immediate messenger-RNA function."
      },
      "C": {
        "why": "That describes retroviral replication, whose RNA is not used this way.",
        "counter": "A +ssRNA genome can bind host ribosomes without reverse transcription."
      },
      "D": {
        "why": "The virus in the stem is positive-sense, not negative-sense.",
        "counter": "Negative-sense RNA first needs a packaged polymerase to make complementary +RNA."
      }
    },
    "rule": "+ssRNA = infectious mRNA at entry; −ssRNA first requires virion-supplied RNA polymerase."
  },
  "bio-b01-09": {
    "trapPerOption": {
      "A": {
        "why": "No fungus is required, and the experiment assays bacteriophage infectivity.",
        "counter": "Each plaque marks phage-mediated clearing of a bacterial lawn."
      },
      "B": {
        "why": "Prophages do not photosynthesise or bleach bacterial lawns.",
        "counter": "Plaques are clear because infected bacteria lyse, not because pigment disappears."
      },
      "D": {
        "why": "Silent integration would preserve rather than clear the bacterial lawn.",
        "counter": "Strictly lytic phages propagate outward through repeated bacterial lysis."
      }
    },
    "rule": "Clear plaque on a bacterial lawn = localised lytic phage propagation."
  },
  "bio-b01-10": {
    "trapPerOption": {
      "A": {
        "why": "Variola is neither a simple non-enveloped helical rod nor an RNA virus.",
        "counter": "The classic helical plant virion is tobacco mosaic virus."
      },
      "B": {
        "why": "Adenovirus displays icosahedral symmetry and contains dsDNA.",
        "counter": "Helical capsomeres around RNA describe TMV."
      },
      "C": {
        "why": "T4 has an icosahedral head, tail sheath and fibres rather than a simple rod.",
        "counter": "TMV is the textbook helical, rod-shaped RNA virus."
      }
    },
    "rule": "Rod + helical capsomere tube + ssRNA plant virus = tobacco mosaic virus."
  },
  "bio-b01-11": {
    "trapPerOption": {
      "B": {
        "why": "Influenza has segmented RNA, and gradual point mutation causes antigenic drift.",
        "counter": "Abrupt shift after co-infection results from segment reassortment."
      },
      "C": {
        "why": "Prophages belong to bacterial lysogeny, not influenza replication.",
        "counter": "Influenza reassorts RNA segments rather than forming prophages."
      },
      "D": {
        "why": "Viruses do not reproduce by binary fission, and budding does not exchange genome segments.",
        "counter": "Co-packaging segments from different parental viruses creates the new subtype."
      }
    },
    "rule": "Segment reassortment → abrupt antigenic shift; point mutations → gradual antigenic drift."
  },
  "bio-b01-12": {
    "trapPerOption": {
      "A": {
        "why": "HIV protease does not mediate entry by cutting CD4.",
        "counter": "The drug acts after gene expression, during polyprotein processing and maturation."
      },
      "B": {
        "why": "Reverse transcriptase performs that step, and the stem states it still occurs.",
        "counter": "Protease inhibition acts late, not at reverse transcription."
      },
      "C": {
        "why": "Neither HIV nor its capsid synthesises host ribosomes.",
        "counter": "Non-infectious particles here lack proper viral polyprotein cleavage."
      }
    },
    "rule": "HIV reverse transcriptase copies the genome; HIV protease matures the virion by polyprotein cleavage."
  },
  "bio-b06-01": {
    "trapPerOption": {
      "A": {
        "why": "This halves catalytic capacity despite adding more enzyme.",
        "counter": "At fixed specific activity, Vmax is directly proportional to enzyme concentration."
      },
      "C": {
        "why": "Doubling enzyme does not double the substrate concentration needed for half-maximal velocity.",
        "counter": "For simple Michaelis–Menten kinetics, Km is an enzyme–substrate constant, not an enzyme-amount readout."
      },
      "D": {
        "why": "This leaves capacity unchanged while incorrectly changing substrate affinity behaviour.",
        "counter": "More active enzyme increases Vmax while Km stays unchanged when conditions are fixed."
      }
    },
    "rule": "More enzyme raises Vmax proportionally; it does not change Km in simple Michaelis–Menten kinetics."
  },
  "bio-b06-02": {
    "trapPerOption": {
      "A": {
        "why": "Pure non-competitive inhibition lowers Vmax rather than leaving it recoverable.",
        "counter": "An unchanged Vmax with increased apparent Km is the competitive signature."
      },
      "B": {
        "why": "Uncompetitive inhibition lowers both apparent Km and Vmax.",
        "counter": "Only ES binding produces parallel double-reciprocal lines, not a shared 1/v intercept."
      },
      "C": {
        "why": "Irreversible loss of active enzyme cannot be overcome simply by adding substrate.",
        "counter": "Competitive inhibitor and substrate compete for the free active site."
      }
    },
    "rule": "Competitive inhibition: ↑apparent Km, unchanged Vmax, shared 1/v intercept."
  },
  "bio-b06-03": {
    "trapPerOption": {
      "A": {
        "why": "That is competitive inhibition, where substrate competes for free E.",
        "counter": "Equal-affinity binding to E and ES defines pure non-competitive inhibition."
      },
      "B": {
        "why": "An inhibitor cannot increase catalytic capacity by reducing productive enzyme complexes.",
        "counter": "Pure non-competitive inhibition decreases Vmax at fixed total enzyme."
      },
      "D": {
        "why": "Stabilising a non-productive inhibited complex does not accelerate product formation.",
        "counter": "The inhibited complexes remove catalytic capacity rather than activate the enzyme."
      }
    },
    "rule": "Pure non-competitive (equal affinity for E and ES): ↓Vmax, unchanged Km."
  },
  "bio-b06-04": {
    "trapPerOption": {
      "B": {
        "why": "This contradicts the stated requirement that substrate bind first.",
        "counter": "ES-exclusive binding defines uncompetitive inhibition."
      },
      "C": {
        "why": "The measured Km halves, so pure non-competitive kinetics do not fit.",
        "counter": "Uncompetitive binding lowers both apparent Km and Vmax by the same factor."
      },
      "D": {
        "why": "The data describe a reversible kinetic mechanism, not global protein unfolding.",
        "counter": "Parallel Lineweaver–Burk lines are the uncompetitive fingerprint."
      }
    },
    "rule": "Uncompetitive = ES-only binding → ↓apparent Km and ↓Vmax proportionally; parallel LB lines."
  },
  "bio-b06-05": {
    "trapPerOption": {
      "A": {
        "why": "Large substrate-triggered lobe movement contradicts a strictly rigid site.",
        "counter": "Induced fit explicitly includes conformational adjustment after substrate contact."
      },
      "B": {
        "why": "ATP is still phosphoryl donor, and conformational change does not raise ΔG to drive catalysis.",
        "counter": "Induced fit improves orientation and transition-state stabilisation."
      },
      "C": {
        "why": "A functional catalytic rearrangement is not destructive denaturation.",
        "counter": "Hexokinase changes shape to create a more selective catalytic environment."
      }
    },
    "rule": "Induced fit = substrate-guided active-site reorganisation that improves catalytic geometry and specificity."
  },
  "bio-b06-06": {
    "trapPerOption": {
      "A": {
        "why": "A covalently embedded prosthetic group would not diffuse freely through dialysis tubing.",
        "counter": "Recovery with Mg²⁺ identifies a dissociable inorganic cofactor."
      },
      "C": {
        "why": "The stem states that protein concentration and tertiary structure remain intact.",
        "counter": "Only a small diffusible cofactor was lost, not the apoenzyme."
      },
      "D": {
        "why": "Zymogen activation removes peptide by proteolysis, not reversible Mg²⁺ dialysis.",
        "counter": "Simple addition of the metal restores the holoenzyme without proteolysis."
      }
    },
    "rule": "Dialysis can remove small loosely bound cofactors; covalent prosthetic groups stay with the protein."
  },
  "bio-b06-07": {
    "trapPerOption": {
      "B": {
        "why": "Peptide backbones are not instantly hydrolysed by ordinary assay pH changes.",
        "counter": "Specific side-chain protonation states explain activity loss without backbone cleavage."
      },
      "C": {
        "why": "pH does not produce these chemical transformations.",
        "counter": "Proton concentration changes reversible ionisation and ionic/H-bonding interactions."
      },
      "D": {
        "why": "Changing pH does not rewrite the amino-acid sequence.",
        "counter": "The same residues switch protonation states, altering catalysis and sometimes shape."
      }
    },
    "rule": "pH controls side-chain ionisation; optimum pH matches the catalytic protonation states."
  },
  "bio-b06-08": {
    "trapPerOption": {
      "A": {
        "why": "D acts on enzyme 1 at a regulatory site and does not resemble A.",
        "counter": "The physiological pattern is end-product feedback, not substrate mimicry."
      },
      "B": {
        "why": "Activation of production would amplify rather than limit D accumulation.",
        "counter": "Feedback inhibition reduces flux when the end product is already abundant."
      },
      "D": {
        "why": "Allosteric feedback is reversible and does not require proteolytic cleavage.",
        "counter": "D binds a regulatory site to tune pathway flux."
      }
    },
    "rule": "End product inhibits the first committed step allosterically = feedback inhibition."
  },
  "bio-b06-09": {
    "trapPerOption": {
      "A": {
        "why": "The final P:S ratio is unchanged, so thermodynamic favourability did not change.",
        "counter": "Catalysts alter kinetics, not the standard free-energy difference or Keq."
      },
      "B": {
        "why": "No ATP or coupling partner was added, and the equilibrium composition is identical.",
        "counter": "An enzyme alone provides a lower-energy pathway for the same reaction."
      },
      "C": {
        "why": "S ⇌ P remains reversible and reaches the same equilibrium ratio.",
        "counter": "Enzymes accelerate both directions rather than removing the reverse pathway."
      }
    },
    "rule": "Catalysts change how fast equilibrium is reached, never where equilibrium lies."
  },
  "bio-b06-10": {
    "trapPerOption": {
      "B": {
        "why": "Excess substrate fails to restore activity, excluding simple reversible competition.",
        "counter": "Covalent phosphorylation of catalytic serine permanently disables affected enzyme molecules."
      },
      "C": {
        "why": "The evidence is covalent active-site modification, not reversible ES binding.",
        "counter": "Organophosphates chemically modify acetylcholinesterase."
      },
      "D": {
        "why": "Activation would decrease rather than accumulate acetylcholine.",
        "counter": "Inhibited acetylcholinesterase cannot hydrolyse acetylcholine efficiently."
      }
    },
    "rule": "Covalent catalytic-residue modification + no rescue by substrate = irreversible inhibition."
  },
  "bio-b06-11": {
    "trapPerOption": {
      "A": {
        "why": "The forms themselves are enzymes, not substrates or small regulatory molecules.",
        "counter": "Different molecular forms catalysing the same reaction are isoenzymes."
      },
      "B": {
        "why": "Tissue-specific forms catalyse the reaction in their own cells rather than inhibiting one another.",
        "counter": "Subunit variation produces isoenzymes with distinct tissue distributions."
      },
      "D": {
        "why": "CK-MM, CK-MB and CK-BB are complete protein enzymes made of M/B polypeptide subunits.",
        "counter": "They are not small inorganic cofactors."
      }
    },
    "rule": "Same reaction, different molecular forms/tissue distribution = isoenzymes."
  },
  "bio-b06-12": {
    "trapPerOption": {
      "A": {
        "why": "Enzymes are catalysts, not DNA-containing entities, and DNA polymerase makes DNA.",
        "counter": "RNase sensitivity points directly to catalytic RNA."
      },
      "C": {
        "why": "No viral capsid is required by the experiment, and capsids are not ribosomal catalysts.",
        "counter": "Protease resistance plus RNase sensitivity supports an RNA catalyst."
      },
      "D": {
        "why": "ATP synthase makes ATP and is not part of the ribosomal assay.",
        "counter": "The ribosome’s peptidyl-transferase reaction is RNA-catalysed."
      }
    },
    "rule": "Catalytic RNA = ribozyme; the ribosome’s peptidyl-transferase centre is a prime example."
  },
  "bio-b11-01": {
    "trapPerOption": {
      "A": {
        "why": "Open AV valves during systole would allow regurgitation into the atrium.",
        "counter": "Before aortic pressure is exceeded, the aortic valve is still closed and no ejection occurs."
      },
      "B": {
        "why": "Both valve sets do close in isovolumetric relaxation, but pressure is falling then, not rising.",
        "counter": "Rising pressure immediately after AV closure identifies isovolumetric contraction."
      },
      "C": {
        "why": "The stem places the instant after AV-valve closure.",
        "counter": "Atrial systole precedes ventricular systole and occurs with open AV valves."
      }
    },
    "rule": "Pressure rising + all valves closed = isovolumetric contraction; pressure falling + all closed = relaxation."
  },
  "bio-b11-02": {
    "trapPerOption": {
      "A": {
        "why": "AV closure produces the first sound at the start of ventricular systole, not dub.",
        "counter": "Semilunar closure marks the start of ventricular relaxation."
      },
      "C": {
        "why": "Ejection precedes the second sound and requires open semilunar valves.",
        "counter": "Closure of those valves terminates ejection."
      },
      "D": {
        "why": "AV valves open passively when pressure gradients reverse; chordae do not pull them open.",
        "counter": "Initially all valves are closed during isovolumetric relaxation."
      }
    },
    "rule": "S₁ = AV closure/start systole; S₂ = semilunar closure/start isovolumetric relaxation."
  },
  "bio-b11-03": {
    "trapPerOption": {
      "B": {
        "why": "The SA node normally initiates the impulse, and atria depolarise before ventricles.",
        "counter": "Normal excitation proceeds from atria through the AV junction to His–Purkinje tissue."
      },
      "C": {
        "why": "This reverses the pathway and misplaces the physiological delay.",
        "counter": "The AV node delays conduction; Purkinje fibres conduct rapidly."
      },
      "D": {
        "why": "Skipping the AV delay would compromise the completion of ventricular filling.",
        "counter": "Atrial systole precedes rapid His–Purkinje ventricular activation."
      }
    },
    "rule": "SA starts → AV delays for filling → His–Purkinje rapidly activates ventricles."
  },
  "bio-b11-04": {
    "trapPerOption": {
      "A": {
        "why": "Cardiac output multiplies volume per beat by beats per minute.",
        "counter": "CO = 75 cm³ × 80 min⁻¹, not 75 ÷ 80."
      },
      "B": {
        "why": "Systemic cardiac output is defined from one ventricle; both sides carry the same flow in series.",
        "counter": "Do not double-count the pulmonary and systemic circuits."
      },
      "D": {
        "why": "Adding unlike units cannot yield a flow rate.",
        "counter": "Multiply min⁻¹ by cm³·beat⁻¹ and convert 6,000 cm³ to 6 dm³."
      }
    },
    "rule": "CO = HR × SV for one ventricle; 1,000 cm³ = 1 dm³ = 1 L."
  },
  "bio-b11-05": {
    "trapPerOption": {
      "A": {
        "why": "Nodal tissue does not close, and stopping impulses would impair rather than increase output.",
        "counter": "Increased preload enhances contraction through myocardial stretch."
      },
      "C": {
        "why": "The relevant change is ventricular filling and ejection, not atrial entrapment.",
        "counter": "Greater end-diastolic volume increases stroke volume via Frank–Starling."
      },
      "D": {
        "why": "Venous return raises rather than lowers end-diastolic volume and stretch.",
        "counter": "Within the physiological range, greater stretch improves force generation."
      }
    },
    "rule": "More venous return → greater preload/stretch → stronger contraction → larger stroke volume."
  },
  "bio-b11-06": {
    "trapPerOption": {
      "A": {
        "why": "Falling arterial stretch reduces firing, and vagal vasodilation would worsen hypotension.",
        "counter": "The reflex must raise sympathetic and reduce parasympathetic influence."
      },
      "B": {
        "why": "Loss of compensatory tone would allow symptomatic postural hypotension.",
        "counter": "The medulla responds by increasing sympathetic vasomotor and cardiac drive."
      },
      "C": {
        "why": "Stretch falls on standing, and cardiac muscle is not voluntary skeletal muscle.",
        "counter": "Autonomic reflexes adjust cardiac output and resistance vessels."
      }
    },
    "rule": "↓Arterial stretch → ↓baroreceptor firing → ↑sympathetic compensation."
  },
  "bio-b11-07": {
    "trapPerOption": {
      "A": {
        "why": "Higher oncotic pressure would draw water toward plasma, not into tissues.",
        "counter": "Albumin loss lowers the osmotic force retaining/reabsorbing water in blood."
      },
      "B": {
        "why": "Capillaries remain one endothelial cell thick; the primary disturbance is Starling forces.",
        "counter": "Reduced oncotic pressure favours net fluid retention in interstitium."
      },
      "D": {
        "why": "Erythrocytes do not transform into albumin or secrete lymph.",
        "counter": "Loss of plasma albumin alters fluid balance across otherwise intact capillaries."
      }
    },
    "rule": "Low plasma albumin → low oncotic pressure → less capillary fluid reabsorption → oedema."
  },
  "bio-b11-08": {
    "trapPerOption": {
      "B": {
        "why": "Systolic contraction compresses intramyocardial coronary vessels, especially in the left ventricle.",
        "counter": "Relaxation in diastole relieves that compression and permits coronary inflow."
      },
      "C": {
        "why": "Chamber blood does not replace the coronary arterial supply of thick ventricular myocardium.",
        "counter": "Coronary arteries arise from the aorta and perfuse the heart wall."
      },
      "D": {
        "why": "AV valves separate atria and ventricles and do not pump systemic venous blood.",
        "counter": "The key limitation is shortened diastolic coronary perfusion time."
      }
    },
    "rule": "Tachycardia ↑O₂ demand and ↓diastolic left-coronary perfusion time."
  },
  "bio-b11-09": {
    "trapPerOption": {
      "A": {
        "why": "Capillaries have a single endothelial layer and no muscular pumping wall.",
        "counter": "Slow velocity follows from total cross-sectional area in the continuity relation."
      },
      "C": {
        "why": "Capillaries do not contain semilunar valves.",
        "counter": "Flow slows because total area is huge, not because valves block the bed."
      },
      "D": {
        "why": "A smaller total area at the same flow would increase velocity.",
        "counter": "The parallel capillary network has the largest aggregate cross-sectional area."
      }
    },
    "rule": "At fixed Q, greater total cross-sectional area means lower mean velocity (Q = Av)."
  },
  "bio-b11-10": {
    "trapPerOption": {
      "A": {
        "why": "This assumes inverse first-power rather than fourth-power radius dependence.",
        "counter": "Poiseuille resistance varies as 1/r⁴, so halving r gives 2⁴ = 16."
      },
      "B": {
        "why": "This squares the radius factor instead of raising it to the fourth power.",
        "counter": "Both radius and length terms matter, but R ∝ 1/r⁴."
      },
      "D": {
        "why": "Narrowing a vessel increases rather than decreases hydraulic resistance.",
        "counter": "Vasoconstriction reduces flow at a fixed pressure gradient."
      }
    },
    "rule": "Arteriolar R ∝ 1/r⁴: half radius → 16× resistance → 1/16 flow at fixed ΔP."
  },
  "bio-b11-11": {
    "trapPerOption": {
      "A": {
        "why": "Every wave is assigned to the wrong chamber or event.",
        "counter": "The sequence is atrial depolarisation, ventricular depolarisation, then ventricular repolarisation."
      },
      "B": {
        "why": "The ECG records electrical potentials, not mechanical valve sounds.",
        "counter": "S₁ and S₂ are acoustic events, not P and T waves."
      },
      "C": {
        "why": "This mixes electrical tracing with mechanical and acoustic phases.",
        "counter": "QRS triggers ventricular systole; it is not ventricular filling."
      }
    },
    "rule": "P → atria depolarise; QRS → ventricles depolarise; T → ventricles repolarise."
  },
  "bio-b11-12": {
    "trapPerOption": {
      "B": {
        "why": "AV valves open passively during filling; pulling them open in systole would cause regurgitation.",
        "counter": "Chordae tether closed cusps and prevent prolapse into the atria."
      },
      "C": {
        "why": "Semilunar valves lack chordae and must open during ventricular ejection.",
        "counter": "Papillary–chordae apparatus belongs to AV valves."
      },
      "D": {
        "why": "SA-node automaticity is electrical/membrane-based, not chordal traction.",
        "counter": "Papillary muscles serve valve competence, not pacemaker generation."
      }
    },
    "rule": "Papillary muscle + chordae = prevent AV-valve prolapse, not active valve opening."
  },
  "chem-c01-01": {
    "trapPerOption": {
      "B": {
        "why": "That would require 6.0 mol H₂ for 2.0 mol N₂.",
        "counter": "Only 3.0 mol H₂ is available, so H₂ runs out first."
      },
      "C": {
        "why": "The product coefficient is 2, and H₂—not N₂—is limiting.",
        "counter": "Three moles H₂ react with 1 mol N₂ to give 2 mol NH₃."
      },
      "D": {
        "why": "The product amount is right, but all 3.0 mol H₂ is consumed.",
        "counter": "N₂ is present in excess by 1.0 mol."
      }
    },
    "rule": "Divide available moles by stoichiometric coefficient; the smallest quotient identifies the limiting reactant."
  },
  "chem-c01-02": {
    "trapPerOption": {
      "A": {
        "why": "Thirty percent is the shortfall, not the recovered fraction.",
        "counter": "Percentage yield measures actual recovered product ÷ theoretical product."
      },
      "B": {
        "why": "The yield ratio is inverted and then misused.",
        "counter": "Always place actual yield in the numerator."
      },
      "D": {
        "why": "1.75 mol is less than 2.50 mol, so yield cannot exceed 100%.",
        "counter": "Actual/theoretical = 1.75/2.50 = 0.70."
      }
    },
    "rule": "Percentage yield = actual ÷ theoretical × 100; actual and theoretical must use matching units."
  },
  "chem-c01-03": {
    "trapPerOption": {
      "A": {
        "why": "The combustion amounts give mole ratios for the sample, not necessarily one mole of hydrocarbon.",
        "counter": "Use the empirical ratio first, then the molar mass multiplier."
      },
      "C": {
        "why": "C₂H₄ has molar mass 28 g·mol⁻¹, while its empirical formula is CH₂.",
        "counter": "CH₂ has mass 14; 56/14 = 4 gives C₄H₈."
      },
      "D": {
        "why": "CH₂ is only the simplest ratio and has mass 14 g·mol⁻¹.",
        "counter": "A molecular formula is an integer multiple of the empirical formula."
      }
    },
    "rule": "Combustion gives C from CO₂ and H = 2 × H₂O; then multiply the empirical formula by M/M_empirical."
  },
  "chem-c01-04": {
    "trapPerOption": {
      "A": {
        "why": "The 250 cm³ is the final volume, not an additional solvent volume.",
        "counter": "Use V₂ = 250 cm³ = 0.250 dm³."
      },
      "B": {
        "why": "Adding water at fixed solute moles lowers concentration.",
        "counter": "The final volume is five times the aliquot volume, so molarity falls five-fold."
      },
      "C": {
        "why": "0.100 mol is an amount of solute, not its concentration.",
        "counter": "Divide 0.100 mol by 0.250 dm³ to obtain 0.400 mol·dm⁻³."
      }
    },
    "rule": "M₁V₁ = M₂V₂; V₂ is final solution volume, not merely the volume of water added."
  },
  "chem-c01-05": {
    "trapPerOption": {
      "A": {
        "why": "Those values belong to H₂, which contributes three of the four moles.",
        "counter": "N₂ contributes 1/4 of total moles and therefore 1/4 of pressure."
      },
      "B": {
        "why": "The mole fraction is right, but partial pressure also requires multiplying by total pressure.",
        "counter": "Dalton’s relation is pᵢ = XᵢP_total."
      },
      "D": {
        "why": "Mole fractions in a mixture account for all components.",
        "counter": "Total moles = 4.0, so X(N₂) = 1/4."
      }
    },
    "rule": "Xᵢ = nᵢ/n_total and pᵢ = XᵢP_total; mole fractions sum to 1 and partial pressures sum to P_total."
  },
  "chem-c01-06": {
    "trapPerOption": {
      "B": {
        "why": "Hydrogen bonding does not cap a hydrate at one water per anion.",
        "counter": "The measured mass loss determines x."
      },
      "C": {
        "why": "A ratio of total hydrated mass to dry mass is not a mole ratio.",
        "counter": "Convert water-loss mass and anhydrous-residue mass separately to moles."
      },
      "D": {
        "why": "Ten would require 1.80 g water per 1.60 g CuSO₄, not 0.90 g.",
        "counter": "0.05 mol water ÷ 0.01 mol salt = 5."
      }
    },
    "rule": "For hydrates, x = moles of water lost ÷ moles of anhydrous residue."
  },
  "chem-c01-07": {
    "trapPerOption": {
      "A": {
        "why": "An average of 35.5 lies closer to 35, so the lighter isotope is more abundant.",
        "counter": "Only 25% abundance of ³⁷X pulls the mean from 35 to 35.5."
      },
      "B": {
        "why": "Equal amounts would give (35 + 37)/2 = 36.0.",
        "counter": "The target 35.5 is only one-quarter of the way from 35 to 37."
      },
      "C": {
        "why": "An individual ³⁵X atom is ~35 u; fractional average mass reflects a population mixture.",
        "counter": "A pure ³⁵X sample would average 35, not 35.5."
      }
    },
    "rule": "For two isotopes, Aᵣ = f₁A₁ + (1 − f₁)A₂; the average lies closer to the more abundant isotope."
  },
  "chem-c01-08": {
    "trapPerOption": {
      "A": {
        "why": "Heavier ions at the same charge are deflected less, and ions must be charged for analysis.",
        "counter": "Magnetic deflection depends on m/z; detection compares ion abundance."
      },
      "C": {
        "why": "Equal m/z-independent deflection would defeat mass separation.",
        "counter": "The analyser separates m/z values and the detector records their signals."
      },
      "D": {
        "why": "Neutral particles are not steered by the electromagnetic analyser.",
        "counter": "Ionisation precedes m/z separation and abundance detection."
      }
    },
    "rule": "Mass spectrometry: ionise → separate by m/z → detect relative ion abundance; lower m/z bends more."
  },
  "chem-c01-09": {
    "trapPerOption": {
      "B": {
        "why": "This ignores both subscripts in one formula unit.",
        "counter": "Each mole of salt releases 2 mol Al³⁺ and 3 mol sulfate."
      },
      "C": {
        "why": "The aluminium value is right, but the 3:1 sulfate stoichiometry is missing.",
        "counter": "Sulfate concentration is 3 × 0.25 = 0.75 mol·dm⁻³."
      },
      "D": {
        "why": "This swaps the 2:3 ion coefficients.",
        "counter": "Al₂ contributes 2; (SO₄)₃ contributes 3."
      }
    },
    "rule": "For complete dissociation, multiply salt concentration by each ion’s formula-unit subscript."
  },
  "chem-c01-10": {
    "trapPerOption": {
      "A": {
        "why": "3.01 × 10²³ is the number of O₂ molecules, not atoms.",
        "counter": "Each O₂ molecule contributes two O atoms."
      },
      "B": {
        "why": "11.2 dm³ is half of the stated molar volume.",
        "counter": "There is 0.5 mol O₂, hence 1.0 mol O atoms."
      },
      "C": {
        "why": "Dividing volume by molar volume gives moles.",
        "counter": "11.2/22.4 = 0.5, not 22.4 × 11.2."
      }
    },
    "rule": "Gas moles = V/V_m; then multiply by atoms per molecule before using Avogadro’s constant."
  },
  "chem-c01-11": {
    "trapPerOption": {
      "A": {
        "why": "That is the number of Na⁺ ions alone—or Cl⁻ ions alone.",
        "counter": "Each NaCl formula unit yields two ions in solution."
      },
      "C": {
        "why": "NaCl is ionic and dissociates into hydrated Na⁺ and Cl⁻ ions.",
        "counter": "One mole of NaCl gives two moles of dissolved ions."
      },
      "D": {
        "why": "58.5 g is the mass of one mole, not one-tenth of a mole.",
        "counter": "1 mol × 2 ions/formula unit × Nₐ = 1.204 × 10²⁴."
      }
    },
    "rule": "Count every ion produced per formula unit; ionic salts do not form discrete NaCl molecules in water."
  },
  "chem-c01-12": {
    "trapPerOption": {
      "A": {
        "why": "NH₄NO₃ contains two N atoms per formula unit—one in each ion.",
        "counter": "Use 2 × 14 = 28 g N per 80 g molar mass."
      },
      "B": {
        "why": "The correct molar mass is 18 + 17 + 48 = 80, not 70.",
        "counter": "The nitrogen fraction is 28/80 × 100 = 35% by mass."
      },
      "D": {
        "why": "Hydrogen and oxygen contribute substantial mass to the formula.",
        "counter": "Only the two nitrogen atoms count toward nitrogen mass."
      }
    },
    "rule": "Element mass % = (atoms × atomic mass ÷ molar mass) × 100; NH₄NO₃ contains two N atoms."
  },
  "chem-c18-01": {
    "trapPerOption": {
      "A": {
        "why": "This reverses the electron-withdrawing inductive effect of chlorine.",
        "counter": "Chlorine stabilises the carboxylate conjugate base and strengthens the acid."
      },
      "B": {
        "why": "Moving chlorine farther from COOH should weaken, not strengthen, its inductive effect.",
        "counter": "The α-chlorine in ClCH₂COOH exerts the stronger −I stabilisation."
      },
      "D": {
        "why": "Not all molecules contain chlorine, and substituents change carboxyl acidity.",
        "counter": "Acid strength depends on conjugate-base stability, not merely functional-group count."
      }
    },
    "rule": "Electron-withdrawing groups strengthen carboxylic acids; closer −I substituents have the larger effect."
  },
  "chem-c18-02": {
    "trapPerOption": {
      "A": {
        "why": "The carboxylate carbon remains trigonal planar sp², and charge resides mainly on oxygen.",
        "counter": "Equivalent C–O bonds arise from two equivalent resonance contributors."
      },
      "B": {
        "why": "The ethanoate ion has more symmetric charge delocalisation, not less.",
        "counter": "Resonance stabilisation of RCOO⁻ favours loss of H⁺ from RCOOH."
      },
      "C": {
        "why": "O–H is strongly polar and carboxylic acids ionise heterolytically.",
        "counter": "Resonance-stabilised carboxylate is the key thermodynamic reason for enhanced acidity."
      }
    },
    "rule": "Equal carboxylate C–O bonds = equivalent resonance and delocalised negative charge."
  },
  "chem-c18-03": {
    "trapPerOption": {
      "B": {
        "why": "Complete dissociation would lower apparent molar mass and is negligible in non-polar benzene.",
        "counter": "Association—not ionisation—reduces solute particle number here."
      },
      "C": {
        "why": "A single hydroxyl-free carboxylic acid cannot simply form a polyester by itself.",
        "counter": "The benzene-solution association is a reversible hydrogen-bonded dimer."
      },
      "D": {
        "why": "Loss of CO₂ reduces mass rather than doubling it.",
        "counter": "Two CH₃COOH units of mass 60 form one associated particle of mass ~120."
      }
    },
    "rule": "Association raises apparent molar mass; dissociation lowers it. Ethanoic acid dimerises through two H-bonds."
  },
  "chem-c18-04": {
    "trapPerOption": {
      "A": {
        "why": "NH₂⁻ is a strong base and very poor leaving group; amides are relatively unreactive.",
        "counter": "Nitrogen donation also stabilises the amide carbonyl."
      },
      "C": {
        "why": "Ethoxide is a far stronger base and poorer leaving group than Cl⁻.",
        "counter": "Acyl chlorides are normally the most reactive members of this series."
      },
      "D": {
        "why": "Attached heteroatoms change resonance donation, electrophilicity and leaving-group ability.",
        "counter": "The usual reactivity order is acyl chloride > anhydride > ester/acid > amide."
      }
    },
    "rule": "Acyl substitution speeds up with a more electrophilic carbonyl and a weaker-base leaving group."
  },
  "chem-c18-05": {
    "trapPerOption": {
      "A": {
        "why": "For ordinary Fischer esterification of a primary alcohol, the alcohol oxygen becomes the ester’s single-bonded O.",
        "counter": "The acid loses OH and the alcohol loses H in the net condensation."
      },
      "B": {
        "why": "An oxygen isotope cannot turn into a carbon-labelled methyl group.",
        "counter": "Track the labelled oxygen through the ester bond."
      },
      "C": {
        "why": "Fischer esterification retains the carboxyl carbon and does not release CO₂.",
        "counter": "The product is ethyl ethanoate bearing the alcohol-derived oxygen."
      }
    },
    "rule": "Fischer esterification (1°/2° alcohol, acyl–O cleavage): acid loses OH, alcohol loses H, alcohol O stays in ester."
  },
  "chem-c18-06": {
    "trapPerOption": {
      "A": {
        "why": "CO₂ carbon is retained as the carboxyl carbon; there is no discarded nitrile carbon.",
        "counter": "Ethyl Grignard + CO₂ gives a three-carbon acid."
      },
      "B": {
        "why": "Carbonation followed by ordinary aqueous work-up gives a carboxylic acid, not full reduction.",
        "counter": "LiAlH₄ reduction would be a separate step."
      },
      "D": {
        "why": "One CO₂ supplies one carbonyl/carboxyl carbon and the product is an acid after work-up.",
        "counter": "The ethyl nucleophile forms CH₃CH₂COO⁻ before acidification."
      }
    },
    "rule": "RMgX + CO₂, then H₃O⁺ → RCOOH: the CO₂ carbon becomes the carboxyl carbon."
  },
  "chem-c18-07": {
    "trapPerOption": {
      "A": {
        "why": "Nitrile hydrolysis retains the C≡N carbon in COOH.",
        "counter": "CH₃CH₂CN therefore gives a three-carbon acid, not a two-carbon acid."
      },
      "C": {
        "why": "That describes nitrile reduction, not aqueous hydrolysis.",
        "counter": "Water and acid convert C≡N into C(=O)OH."
      },
      "D": {
        "why": "An amide is an intermediate that hydrolyses further under prolonged aqueous acid.",
        "counter": "Complete hydrolysis proceeds RCN → RCONH₂ → RCOOH."
      }
    },
    "rule": "Count the nitrile carbon: R–C≡N + 2H₂O → R–COOH + NH₃/NH₄⁺."
  },
  "chem-c18-08": {
    "trapPerOption": {
      "B": {
        "why": "Carboxyl carbon is C-1 and is not replaced by bromine in HVZ.",
        "counter": "Halogenation occurs at the α-carbon, C-2."
      },
      "C": {
        "why": "HVZ requires an α-hydrogen and selectively brominates the α-position.",
        "counter": "C-3 is β to COOH in propanoic acid."
      },
      "D": {
        "why": "No benzene ring is present and HVZ does not aromatise propanoic acid.",
        "counter": "The product remains a three-carbon carboxylic acid."
      }
    },
    "rule": "HVZ: Br₂/red P brominates the α-carbon of carboxylic acids that possess α-hydrogens."
  },
  "chem-c18-09": {
    "trapPerOption": {
      "A": {
        "why": "Decarboxylation removes the carboxyl carbon in carbonate.",
        "counter": "A three-carbon carboxylate gives a two-carbon alkane."
      },
      "B": {
        "why": "Soda-lime decarboxylation removes CO₂ equivalents, not merely H₂.",
        "counter": "CH₃CH₂COO⁻ loses –COO⁻ and is replaced by H."
      },
      "C": {
        "why": "Strong heating with NaOH/CaO does not reduce the salt or release sodium metal.",
        "counter": "The balanced transformation is RCOONa + NaOH → RH + Na₂CO₃."
      }
    },
    "rule": "Soda-lime decarboxylation replaces –COONa with H, giving an alkane with one fewer carbon."
  },
  "chem-c18-10": {
    "trapPerOption": {
      "A": {
        "why": "Ammonia neutralisation does not reduce COOH to CH₃ or attach an ethyl group to nitrogen.",
        "counter": "The initial salt is CH₃COO⁻NH₄⁺, which dehydrates to CH₃CONH₂."
      },
      "C": {
        "why": "Nitrile formation requires much stronger dehydration of the amide.",
        "counter": "Room-temperature ammonia first forms the ammonium carboxylate salt."
      },
      "D": {
        "why": "The two-carbon acyl skeleton of ethanoic acid is retained in ethanamide.",
        "counter": "No carbon is lost during ammonium-salt formation and dehydration."
      }
    },
    "rule": "RCOOH + NH₃ → RCOONH₄; heat → RCONH₂ + H₂O."
  },
  "chem-c18-11": {
    "trapPerOption": {
      "A": {
        "why": "SOCl₂ forms an acyl chloride; it does not reduce the acid to ethanol.",
        "counter": "The useful feature is gaseous SO₂ and HCl evolution."
      },
      "B": {
        "why": "SOCl₂ supplies no carbon and ethanoic acid gives ethanoyl chloride.",
        "counter": "Only the –OH of COOH is replaced by Cl."
      },
      "D": {
        "why": "SOCl₂ is the reactive chlorinating reagent, not an inert solvent.",
        "counter": "CH₃COOH + SOCl₂ → CH₃COCl + SO₂↑ + HCl↑."
      }
    },
    "rule": "Acid + SOCl₂ → acyl chloride + SO₂↑ + HCl↑; gaseous by-products aid isolation."
  },
  "chem-c18-12": {
    "trapPerOption": {
      "B": {
        "why": "The carboxyl carbon is terminal C-1, so reduction gives a primary alcohol.",
        "counter": "LiAlH₄ converts –COOH into –CH₂OH."
      },
      "C": {
        "why": "LiAlH₄ is a strong hydride donor that reduces aldehydes as well as acids.",
        "counter": "Excess LiAlH₄ followed by hydrolysis takes the acid through to the primary alcohol."
      },
      "D": {
        "why": "Hydride reagents reduce rather than oxidise, and a terminal acid cannot give butanone this way.",
        "counter": "The four-carbon skeleton becomes CH₃CH₂CH₂CH₂OH."
      }
    },
    "rule": "LiAlH₄ then H₂O: RCOOH → RCH₂OH (1° alcohol); NaBH₄ is usually too weak for RCOOH."
  }
}
