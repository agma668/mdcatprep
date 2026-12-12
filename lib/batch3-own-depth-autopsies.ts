// Per-option distractor autopsies for Batch t5-batch3-depth (60 original items):
//   B-14 Digestion, C-12 Transition Elements, C-13 Organic Fundamentals,
//   C-15 Alkyl Halides, C-16 Alcohols and Phenols — 12 each (3A/3B/3C/3D).
// Generated from the same option records as the bank to lock trap letters to keys.

import type { DistractorAutopsy } from "./distractor-autopsies.ts";

export const BATCH3_OWN_DEPTH_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "bio-b14-01": {
    "trapPerOption": {
      "A": {
        "why": "This swaps both the gastric cell type and the vitamin involved in the clinical picture.",
        "counter": "Gastrin comes from pyloric G cells; the missing parietal-cell product needed here is intrinsic factor."
      },
      "C": {
        "why": "Pepsin digests proteins but parietal-cell destruction lowers rather than increases gastric proteolysis.",
        "counter": "Vitamin B₁₂ binds intrinsic factor and is absorbed in the ileum; it is not digested away by pepsin."
      },
      "D": {
        "why": "This invents a biliary role for duodenal Brunner glands and treats a water-soluble vitamin as a lipid.",
        "counter": "Brunner glands secrete alkaline mucus; bile is made by hepatocytes, and B₁₂ needs intrinsic factor."
      }
    },
    "rule": "Parietal cell = HCl + intrinsic factor; intrinsic factor + B₁₂ → absorption in terminal ileum."
  },
  "bio-b14-02": {
    "trapPerOption": {
      "A": {
        "why": "This reverses the pH preference of the stomach's main protease.",
        "counter": "Pepsin works in strongly acidic gastric juice around pH 1.5–2, not in an alkaline medium."
      },
      "B": {
        "why": "Dilute gastric acid alone does not perform rapid sequence-specific proteolysis of a meal.",
        "counter": "Acid activates the enzyme and helps denature protein; pepsin then catalyses peptide-bond hydrolysis."
      },
      "C": {
        "why": "This confuses two different zymogens and names an enzyme with an impossible conversion.",
        "counter": "Enteropeptidase activates pancreatic trypsinogen; HCl and pepsin activate gastric pepsinogen."
      }
    },
    "rule": "Stomach: HCl → pepsinogen to pepsin; duodenum: enteropeptidase → trypsinogen to trypsin."
  },
  "bio-b14-03": {
    "trapPerOption": {
      "B": {
        "why": "Salivary and pancreatic amylases are separately secreted active enzymes, not converted into one another.",
        "counter": "Enteropeptidase acts on a pancreatic protease zymogen in the duodenum, not on salivary amylase."
      },
      "C": {
        "why": "This reverses pepsin activation and assigns it to the wrong cell and intestinal enzyme.",
        "counter": "Chief cells release pepsinogen and gastric acid activates it independently of enteropeptidase."
      },
      "D": {
        "why": "Bile pigments and lipase are unrelated molecules from different organs and are not interconverted.",
        "counter": "Pancreatic acinar cells synthesize lipase; bile is an enzyme-free secretion made by the liver."
      }
    },
    "rule": "Enteropeptidase starts the pancreatic protease cascade by activating trypsinogen → trypsin."
  },
  "bio-b14-04": {
    "trapPerOption": {
      "A": {
        "why": "Bile contains no digestive enzyme, and 'bile amylase' is not a real lipolytic enzyme.",
        "counter": "Pancreatic lipase hydrolyses ester bonds; bile salts only prepare a physical emulsion."
      },
      "B": {
        "why": "This reverses the synthesis and storage sites of bile.",
        "counter": "Hepatocytes make bile; the gall bladder stores and concentrates it, while acinar cells make lipase."
      },
      "D": {
        "why": "Fat digestion does not turn fatty acids into glucose in the intestinal lumen.",
        "counter": "Lipase yields fatty acids and monoglycerides, which form micelles for absorption into enterocytes."
      }
    },
    "rule": "Bile emulsifies (physical digestion); pancreatic lipase hydrolyses (chemical digestion)."
  },
  "bio-b14-05": {
    "trapPerOption": {
      "A": {
        "why": "This misplaces G cells and assigns pancreatic duct function to the gall bladder.",
        "counter": "Gastric antral G cells make gastrin; duodenal S cells respond to acid with secretin."
      },
      "B": {
        "why": "Pepsin is an acid-activated protease from gastric chief cells, not a duodenal antacid.",
        "counter": "Acid neutralisation requires HCO₃⁻ secretion, not a protein-digesting enzyme."
      },
      "D": {
        "why": "Insulin is an endocrine metabolic hormone regulated mainly by blood glucose, not the acid-neutralising reflex.",
        "counter": "The enterogastric response to acid uses secretin to drive alkaline pancreatic juice."
      }
    },
    "rule": "Acid in duodenum → secretin → bicarbonate-rich pancreatic juice; fat/protein → CCK → enzymes + bile."
  },
  "bio-b14-06": {
    "trapPerOption": {
      "B": {
        "why": "This is the exact opposite of CCK's digestive response to fatty, protein-rich chyme.",
        "counter": "CCK promotes delivery of both stored bile and pancreatic enzymes when they are needed."
      },
      "C": {
        "why": "CCK is an intestinal I-cell hormone, not a gastric parietal-cell zymogen activator.",
        "counter": "Duodenal/jejunal I cells release CCK; gastric HCl activates pepsinogen."
      },
      "D": {
        "why": "That limited description fits secretin much better and omits CCK's defining gall-bladder action.",
        "counter": "Secretin favours HCO₃⁻-rich fluid; CCK drives gall-bladder contraction and pancreatic enzymes."
      }
    },
    "rule": "CCK = fat/protein signal → gall bladder contracts + pancreatic enzymes; secretin = acid signal → HCO₃⁻."
  },
  "bio-b14-07": {
    "trapPerOption": {
      "A": {
        "why": "Short-chain fatty acids can enter portal blood more directly, but long-chain lipids require lipoprotein packaging.",
        "counter": "Water-poor long-chain lipids are exported from enterocytes in chylomicrons through lymph."
      },
      "B": {
        "why": "Micelles, not preformed chylomicrons, deliver lipids to enterocytes; chylomicrons are assembled inside the cell.",
        "counter": "Enterocytes synthesize chylomicrons after re-esterification; glucose and amino acids enter capillaries."
      },
      "C": {
        "why": "Luminal lipase hydrolyses most triglyceride before uptake, so intact triglyceride does not simply cross unchanged.",
        "counter": "Absorbed products are rebuilt into triglyceride inside enterocytes and exported via lymph, not portal blood."
      }
    },
    "rule": "Long-chain lipid → micelle → enterocyte → chylomicron → lacteal/lymph; glucose & amino acids → portal blood."
  },
  "bio-b14-08": {
    "trapPerOption": {
      "A": {
        "why": "Glucose is a nutrient, not an antibiotic or intestinal disinfectant.",
        "counter": "ORS replaces fluid and electrolytes by absorption; it does not kill the cholera organism."
      },
      "C": {
        "why": "The cholera-toxin-driven secretory defect is not instantly switched off by a glucose drink.",
        "counter": "ORS works despite continued secretion because absorptive Na⁺–glucose cotransport remains functional."
      },
      "D": {
        "why": "Water is not pumped by an enzyme, and pepsin is a gastric protease rather than a colonic transporter.",
        "counter": "Water follows osmotic gradients generated by solute absorption, mainly in the small intestine here."
      }
    },
    "rule": "In cholera, secretion rises but Na⁺–glucose cotransport survives — so glucose + Na⁺ ORS pulls water back in."
  },
  "bio-b14-09": {
    "trapPerOption": {
      "B": {
        "why": "This invents villi and misclassifies a hormone and a gastric protease as colonic digestive enzymes.",
        "counter": "Absorptive villi characterize the small intestine; gastrin is a hormone and pepsin acts in the stomach."
      },
      "C": {
        "why": "This assigns small-intestinal nutrient absorption to the colon and sends water-soluble nutrients into lymph.",
        "counter": "Monosaccharides and amino acids are absorbed in small-intestinal capillaries before the colon."
      },
      "D": {
        "why": "The appendix is lymphoid tissue attached to the caecum, not the gut's CCK endocrine organ.",
        "counter": "CCK comes from proximal small-intestinal I cells; the colon conserves water and salts."
      }
    },
    "rule": "Small intestine = villi + nutrient absorption; large intestine = water/salt recovery + microbiota, no villi."
  },
  "bio-b14-10": {
    "trapPerOption": {
      "A": {
        "why": "This assigns proteases and digestive enzymes to impossible substrates and locations.",
        "counter": "Pepsin digests protein in the stomach; starch digestion uses salivary/pancreatic amylase and intestinal maltase."
      },
      "B": {
        "why": "Bile has no amylase and trypsin hydrolyses peptide rather than glycosidic bonds.",
        "counter": "Acid stops salivary amylase; pancreatic amylase and brush-border disaccharidases act in the small intestine."
      },
      "D": {
        "why": "Lipase acts on triglycerides and gastrin is a hormone, not a carbohydrate-digesting enzyme.",
        "counter": "Starch → dextrins/maltose via amylases; maltose → glucose via brush-border maltase."
      }
    },
    "rule": "Carbohydrate sequence: salivary amylase → acid pause → pancreatic amylase → brush-border disaccharidases → monosaccharides."
  },
  "bio-b14-11": {
    "trapPerOption": {
      "A": {
        "why": "Protease zymogens are enzyme precursors, not circulating carbohydrate reserves.",
        "counter": "Each zymogen is activated at its digestive site and hydrolyses dietary protein in the lumen."
      },
      "C": {
        "why": "Activation does not transform digestive enzymes into immunoglobulins.",
        "counter": "Specific activators such as HCl or enteropeptidase cleave zymogens to active proteases."
      },
      "D": {
        "why": "Active proteases can hydrolyze cellular proteins generally; pancreatic autodigestion is clinically dangerous.",
        "counter": "Premature trypsin activation can trigger pancreatitis, showing why controlled zymogen activation matters."
      }
    },
    "rule": "Zymogens are a safety mechanism: synthesize inactive protease, activate only at the correct digestive location."
  },
  "bio-b14-12": {
    "trapPerOption": {
      "A": {
        "why": "The gall bladder is still present and pancreatic enzyme synthesis is not abolished by a blocked bile duct.",
        "counter": "Pancreatic lipase still arrives; the missing factor in the lumen is bile for emulsification and micelles."
      },
      "B": {
        "why": "Bile obstruction reduces duodenal delivery rather than causing acid to bleach stool or turn fat into sugar.",
        "counter": "Pale stool reflects reduced stercobilin from blocked bile flow; grease reflects malabsorbed fat."
      },
      "C": {
        "why": "Vitamin K deficiency can coexist with fat malabsorption but does not manufacture bilirubin from fat.",
        "counter": "Bilirubin comes mainly from haem breakdown and accumulates when biliary excretion is blocked."
      }
    },
    "rule": "Obstructive jaundice + greasy pale stool = blocked bile delivery → bilirubin retention + failed fat emulsification/micelles."
  },
  "chem-c12-01": {
    "trapPerOption": {
      "A": {
        "why": "This follows a naive filling order and misses chromium's half-filled subshell stabilization.",
        "counter": "Cr promotes one 4s electron into 3d, giving 3d⁵ 4s¹ rather than 3d⁴ 4s²."
      },
      "B": {
        "why": "The configuration is right but the count forgets the single unpaired 4s electron.",
        "counter": "Five singly occupied 3d orbitals plus one 4s electron give six unpaired electrons."
      },
      "C": {
        "why": "Six d electrons in five orbitals cannot all remain unpaired under Hund's rule.",
        "counter": "Neutral Cr is 3d⁵ 4s¹; a 3d⁶ arrangement alone would pair one d orbital."
      }
    },
    "rule": "Cr = [Ar]3d⁵4s¹ (6 unpaired); Cu = [Ar]3d¹⁰4s¹ (1 unpaired) — the classic 3d exceptions."
  },
  "chem-c12-02": {
    "trapPerOption": {
      "B": {
        "why": "A 3d⁹ ion has one unpaired d electron, so it is paramagnetic and commonly coloured.",
        "counter": "Aqueous Cu²⁺ is blue and attracted into a magnetic field; look instead for 3d¹⁰."
      },
      "C": {
        "why": "The octahedral/high-spin d-electron count here leaves unpaired 3d electrons.",
        "counter": "Ni²⁺ is paramagnetic and commonly green; removing two 4s electrons does not fill 3d."
      },
      "D": {
        "why": "A high-spin 3d⁵ ion has five singly occupied d orbitals.",
        "counter": "Fe³⁺ is strongly paramagnetic; diamagnetism requires all electrons paired, as in Zn²⁺ 3d¹⁰."
      }
    },
    "rule": "d⁰ or d¹⁰ → no unpaired d electrons/no d–d colour; partially filled d¹–d⁹ → often coloured & paramagnetic."
  },
  "chem-c12-03": {
    "trapPerOption": {
      "A": {
        "why": "This misses the coordinated chloride when balancing charge, counts only NH₃ ligands and ionizes every Cl atom.",
        "counter": "The inner Cl⁻ is a ligand; include it in Co charge and coordination number, but not as free Cl⁻."
      },
      "B": {
        "why": "The oxidation state and free chloride count work, but coordination number omits the inner-sphere Cl⁻.",
        "counter": "Five NH₃ plus one coordinated Cl⁻ make six donor attachments around cobalt."
      },
      "D": {
        "why": "This correctly reads the coordination sphere but treats bonded chloride as an outside counter-ion.",
        "counter": "Only the two Cl⁻ ions outside square brackets precipitate immediately with Ag⁺."
      }
    },
    "rule": "Square brackets define the coordination sphere: inner ligands set CN/oxidation state; outer ions ionize and precipitate."
  },
  "chem-c12-04": {
    "trapPerOption": {
      "A": {
        "why": "EDTA⁴⁻ is anionic and has multiple N and carboxylate-O donor sites.",
        "counter": "Deprotonated EDTA wraps around one metal ion and forms six donor–metal bonds."
      },
      "C": {
        "why": "This confuses denticity with bridging and understates EDTA's donor count.",
        "counter": "Bidentate ligands such as oxalate bind twice; EDTA⁴⁻ is normally hexadentate to one metal centre."
      },
      "D": {
        "why": "Ligands donate electron pairs to the metal; EDTA is a Lewis base, not an electrophile.",
        "counter": "Coordinate bonds run ligand donor → metal acceptor, and ring-forming polydentate binding is chelation."
      }
    },
    "rule": "Denticity counts donor atoms bound to ONE metal: en/oxalate = 2, dien = 3, EDTA⁴⁻ = 6; chelates are extra stable."
  },
  "chem-c12-05": {
    "trapPerOption": {
      "A": {
        "why": "This mishandles the three −2 oxalate charges and counts ligand molecules instead of donor bonds.",
        "counter": "Set x + 3(−2) = −3 and count two donor atoms per oxalate."
      },
      "C": {
        "why": "The coordination number is right, but +6 would make the complex charge +6 − 6 = 0 rather than −3.",
        "counter": "Three oxalates carry −6 total; chromium must be +3 to leave net −3."
      },
      "D": {
        "why": "The oxidation state is right but the coordination number counts three chelating ligands as three bonds.",
        "counter": "Each bidentate oxalate forms two coordinate bonds, so three ligands give CN = 6."
      }
    },
    "rule": "CN counts donor–metal bonds, not ligand count: three bidentate ligands → CN 6."
  },
  "chem-c12-06": {
    "trapPerOption": {
      "A": {
        "why": "The colour change tempts a redox interpretation, but no reducing agent is present.",
        "counter": "In both CrO₄²⁻ and Cr₂O₇²⁻, oxygen is −2 and chromium balances at +6."
      },
      "B": {
        "why": "This invents an impossible chromium(VII) oxyanion chemistry for simple acidification.",
        "counter": "Acid couples two chromate ions into dichromate without changing Cr(VI)."
      },
      "C": {
        "why": "This is an incomplete reduction equation lacking electrons and a reductant.",
        "counter": "Dichromate becomes an oxidant only with a reducing agent; acid/base alone shifts chromate ⇌ dichromate."
      }
    },
    "rule": "Yellow chromate ⇌ orange dichromate with pH; Cr stays +6 unless a separate reducing agent is added."
  },
  "chem-c12-07": {
    "trapPerOption": {
      "B": {
        "why": "Oxidation removes electrons rather than adding them, and transition metals lose 4s before 3d.",
        "counter": "Cu is 3d¹⁰4s¹: Cu⁺ becomes 3d¹⁰, while Cu²⁺ becomes 3d⁹."
      },
      "C": {
        "why": "Cu²⁺ cannot keep the same d¹⁰ configuration as Cu⁺ after losing another electron.",
        "counter": "The second ionization removes a 3d electron, leaving one d hole/unpaired electron."
      },
      "D": {
        "why": "Filled d¹⁰ subshells do not produce ordinary d–d colour and absorb all wavelengths equally is contradictory.",
        "counter": "Cu²⁺ is 3d⁹, so ligand-field splitting permits visible d–d absorption."
      }
    },
    "rule": "Remove 4s first when forming ions: Cu → Cu⁺(d¹⁰) → Cu²⁺(d⁹); unpaired d electrons drive colour & paramagnetism."
  },
  "chem-c12-08": {
    "trapPerOption": {
      "A": {
        "why": "This contradicts permanganate, manganese dioxide and the other stated oxidation states.",
        "counter": "Mn(VII) in MnO₄⁻ uses all seven 3d⁵4s² valence electrons formally."
      },
      "B": {
        "why": "Neutral Mn is 3d⁵4s², not d¹⁰, and variable valence arises from ns/(n−1)d energy proximity.",
        "counter": "A half-filled 3d subshell plus 4s electrons can participate to different extents."
      },
      "D": {
        "why": "Five d plus two s electrons give at most seven valence electrons, and coordination number does not force oxidation state.",
        "counter": "Oxidation state depends on electrons used/lost; comparable 3d–4s energies enable several values."
      }
    },
    "rule": "Variable transition-metal oxidation states arise from similar (n−1)d and ns orbital energies."
  },
  "chem-c12-09": {
    "trapPerOption": {
      "A": {
        "why": "This swaps brass and bronze and treats steel as an element rather than an alloy.",
        "counter": "Remember brass has Zn, bronze has Sn, and carbon turns iron into steel."
      },
      "B": {
        "why": "Brass is right, but Pb + Sn describes common solder and graphite is elemental carbon.",
        "counter": "Bronze is copper–tin, while graphite is a carbon allotrope, never a metallic alloy."
      },
      "D": {
        "why": "None of the latter assignments matches the standard alloy/allotrope definitions.",
        "counter": "Keep Cu in both brass and bronze; graphite contains carbon only."
      }
    },
    "rule": "Brass = Cu/Zn; bronze = Cu/Sn; solder = Pb/Sn; steel = Fe/C; graphite = C only."
  },
  "chem-c12-10": {
    "trapPerOption": {
      "A": {
        "why": "Interstitial formation uses small atoms in existing holes rather than replacing the whole metal lattice.",
        "counter": "Retention of conductivity shows that the metallic lattice and delocalized electrons persist."
      },
      "C": {
        "why": "This treats a hard refractory conducting solid as a discrete molecular crystal and uses the wrong formula.",
        "counter": "TiC is an extended interstitial solid, not a collection of soft discrete molecules."
      },
      "D": {
        "why": "Weak intermolecular forces could not account for extreme hardness and a very high melting point.",
        "counter": "Strong interactions within a metal lattice containing small interstitial atoms produce these properties."
      }
    },
    "rule": "Interstitial = small C/N/B/H atoms in metal-lattice holes → hard, refractory, conducting, often non-stoichiometric."
  },
  "chem-c12-11": {
    "trapPerOption": {
      "A": {
        "why": "Iron is the classic Haber-process catalyst named in this distractor's own equation.",
        "counter": "Match the catalyst to the reaction: Fe/Haber, V₂O₅/Contact."
      },
      "B": {
        "why": "Nickel is associated especially with catalytic hydrogenation, not the Contact-process SO₂ oxidation step.",
        "counter": "The Contact catalyst is vanadium(V) oxide, not nickel."
      },
      "C": {
        "why": "Platinum/rhodium gauze is a real catalyst but belongs to nitric-acid manufacture from ammonia.",
        "counter": "Do not swap Ostwald (NH₃ → NO over Pt/Rh) with Contact (SO₂ → SO₃ over V₂O₅)."
      }
    },
    "rule": "Industrial catalysts: V₂O₅ = Contact (SO₂→SO₃); Fe = Haber; Pt/Rh = Ostwald; Ni = hydrogenation."
  },
  "chem-c12-12": {
    "trapPerOption": {
      "B": {
        "why": "A species absorbing all visible wavelengths would look black, not colourless, and Cu²⁺ is not d¹⁰.",
        "counter": "Cu²⁺ is d⁹; colourless Zn²⁺ transmits visible light because it lacks d–d absorption."
      },
      "C": {
        "why": "Spontaneous emission without an energy source cannot explain steady solution colour.",
        "counter": "The solution selectively absorbs visible photons; we see the unabsorbed/transmitted wavelengths."
      },
      "D": {
        "why": "Cu²⁺ has nine d electrons, and a true ionic solution's colour here is absorption rather than colloidal scattering.",
        "counter": "Ligand-field splitting of a d⁹ ion enables visible d–d electronic transitions."
      }
    },
    "rule": "Complex colour = ligand-field d–d absorption of certain wavelengths; observed colour is complementary to absorbed light."
  },
  "chem-c13-01": {
    "trapPerOption": {
      "B": {
        "why": "This reads the terminal –CHO group as a primary alcohol instead of an aldehyde.",
        "counter": "An aldehyde carbonyl at the chain end takes the suffix -anal and is automatically C-1."
      },
      "C": {
        "why": "This numbers the chain from the wrong end and gives the principal functional group C-5.",
        "counter": "The –CHO carbon is always assigned locant 1 when it is the principal group."
      },
      "D": {
        "why": "This changes both the functional group and the bromine position to obtain an invalid structure match.",
        "counter": "The structure is a five-carbon aldehyde carrying Br on C-3, not a ketone."
      }
    },
    "rule": "Choose the longest chain containing the principal group, then give –CHO carbon locant 1 before placing substituents."
  },
  "chem-c13-02": {
    "trapPerOption": {
      "A": {
        "why": "This numbers the five-carbon chain from the methyl end and gives the senior group a high locant.",
        "counter": "Number from –CHO as C-1; the ketone carbon then becomes C-4, expressed as 4-oxo."
      },
      "B": {
        "why": "The terminal –CHO is an aldehyde group, not –CH₂OH.",
        "counter": "A terminal carbonyl with H attached uses -anal; only an alcohol takes -ol."
      },
      "D": {
        "why": "This treats the aldehyde carbonyl as a second ketone, although an H atom is bonded to C-1.",
        "counter": "Keep the senior aldehyde as the parent suffix and name the lower-ranking C=O as oxo-."
      }
    },
    "rule": "When –CHO and >C=O share a chain: aldehyde wins suffix (-anal); ketone becomes an oxo- prefix."
  },
  "chem-c13-03": {
    "trapPerOption": {
      "A": {
        "why": "This gives the triple bond the lower locant when the locant sets are tied.",
        "counter": "In an enyne tie, the double bond receives the lower number: en before yne."
      },
      "C": {
        "why": "C-5 of a terminal alkyne is a hydrogen-bearing carbon, not a valid locant for the triple bond.",
        "counter": "A triple bond between C-4 and C-5 takes the lower atom locant 4."
      },
      "D": {
        "why": "This reverses the standard suffix order and misstates the multiple-bond positions.",
        "counter": "IUPAC enyne names cite -en- before -yne and preserve the five-carbon parent chain."
      }
    },
    "rule": "Enyne rule: lowest multiple-bond set first; if still tied, the DOUBLE bond gets the lower locant (en before yne)."
  },
  "chem-c13-04": {
    "trapPerOption": {
      "A": {
        "why": "Both locant sets are {2,3}, but this assigns the lower locant to methyl rather than bromo.",
        "counter": "Break a locant-set tie alphabetically: bromo precedes methyl, so Br receives C-2."
      },
      "B": {
        "why": "Besides losing the tie-break, this writes methyl before bromo in the name.",
        "counter": "Prefixes are cited alphabetically: bromo before methyl, independent of their position in the formula."
      },
      "C": {
        "why": "This selects a three-carbon chain even though a four-carbon continuous chain exists.",
        "counter": "Choose the longest continuous chain first (butane), then apply locants and prefix order."
      }
    },
    "rule": "Equal substituent locant sets → first point of difference; exact tie → alphabetically first substituent gets the lower locant."
  },
  "chem-c13-05": {
    "trapPerOption": {
      "A": {
        "why": "Both drawn carbon skeletons are unbranched, and their functional classes differ.",
        "counter": "Chain isomers keep the same functional class but branch the carbon skeleton differently."
      },
      "B": {
        "why": "An ether oxygen sits between two carbon groups rather than moving an –OH along one chain.",
        "counter": "Position isomerism changes locant of the same functional group, not –OH versus an ether linkage."
      },
      "C": {
        "why": "Neither saturated C₄H₁₀O compound contains a double bond or a ring locking substituents.",
        "counter": "Cis/trans or E/Z isomerism requires restricted rotation with appropriate different groups."
      }
    },
    "rule": "Same molecular formula + different functional family (e.g. alcohol vs ether, aldehyde vs ketone) = functional isomerism."
  },
  "chem-c13-06": {
    "trapPerOption": {
      "A": {
        "why": "Its terminal =CH₂ carbon carries two identical hydrogen atoms.",
        "counter": "Each doubly bonded carbon must carry two different groups for E/Z isomerism."
      },
      "B": {
        "why": "A terminal double bond has =CH₂ at C-1, so swapping its two H atoms changes nothing.",
        "counter": "Pent-2-ene can show E/Z, but pent-1-ene cannot."
      },
      "D": {
        "why": "Each alkene carbon in (CH₃)₂C=C(CH₃)₂ carries two identical methyl groups.",
        "counter": "Replacing one methyl on a double-bond carbon is needed to make two distinguishable faces."
      }
    },
    "rule": "For C=C geometrical isomerism, test BOTH alkene carbons: each needs two different attached groups."
  },
  "chem-c13-07": {
    "trapPerOption": {
      "A": {
        "why": "Every carbon here has at least two identical attached atoms/groups; C-1 is CH₂Br.",
        "counter": "A stereocentre needs four different groups, not merely a halogen somewhere in the molecule."
      },
      "C": {
        "why": "The central carbon is bonded to Br and three identical CH₃ groups.",
        "counter": "Three identical methyl groups give a plane of symmetry and rule out chirality."
      },
      "D": {
        "why": "C-2 carries two Br atoms and two identical methyl groups.",
        "counter": "Duplicated substituents on the candidate carbon prevent a non-superimposable mirror image."
      }
    },
    "rule": "Classic chirality test: one sp³ carbon bonded to four DIFFERENT groups, with no internal symmetry plane."
  },
  "chem-c13-08": {
    "trapPerOption": {
      "B": {
        "why": "Both are unbranched alcohols differing only in the position of –OH.",
        "counter": "That pair shows position isomerism; metamers must differ in alkyl groups around a polyvalent function."
      },
      "C": {
        "why": "These alkenes differ in double-bond position, not in groups flanking a heteroatom.",
        "counter": "But-1-ene/but-2-ene is another position-isomer pair."
      },
      "D": {
        "why": "An aldehyde and a ketone belong to different functional classes.",
        "counter": "Propanal/propanone are functional-group isomers; metamers stay within the same ether/amine class."
      }
    },
    "rule": "Metamerism = same formula and same functional group (classically R–O–R′), different alkyl groups on its two sides."
  },
  "chem-c13-09": {
    "trapPerOption": {
      "A": {
        "why": "Both forms keep the same unbranched three-carbon skeleton.",
        "counter": "Tautomerism relocates H and a double bond without requiring carbon-chain branching."
      },
      "B": {
        "why": "Resonance structures never involve movement of an atomic nucleus such as H⁺.",
        "counter": "Keto–enol interconversion shifts an actual proton and changes σ/π bond locations."
      },
      "D": {
        "why": "Free single-bond rotation gives conformations, not a proton-transfer equilibrium or E/Z pair.",
        "counter": "Tautomers differ in atom connectivity and can often be isolated under suitable conditions."
      }
    },
    "rule": "Resonance moves electrons only; tautomerism moves a proton plus bonds and creates distinct constitutional isomers."
  },
  "chem-c13-10": {
    "trapPerOption": {
      "B": {
        "why": "This counts only one carbon of the triple bond as sp-hybridized.",
        "counter": "Both carbons of C≡C have two electron domains and linear sp hybridization."
      },
      "C": {
        "why": "This treats one of the double-bond carbons as saturated sp³ carbon.",
        "counter": "Both alkene carbons are trigonal-planar sp²; only the terminal CH₃ is sp³."
      },
      "D": {
        "why": "A carbon–carbon triple bond requires sp rather than sp² hybridization.",
        "counter": "Assign by domains: triple-bond C = sp, double-bond C = sp², single-bond-only C = sp³."
      }
    },
    "rule": "Hybridization by carbon domains: 2 domains/one triple bond = sp; 3/double bond = sp²; 4/single bonds only = sp³."
  },
  "chem-c13-11": {
    "trapPerOption": {
      "A": {
        "why": "Homocyclic rings contain only carbon, and pyridine is not a non-aromatic alicyclic ring.",
        "counter": "The ring nitrogen makes it heterocyclic; its planar 6π system makes it aromatic."
      },
      "B": {
        "why": "Pyridine's ring nitrogen contributes one p-orbital electron to the aromatic sextet; its lone pair lies in-plane.",
        "counter": "Do not confuse pyridine (aromatic) with saturated piperidine (heterocyclic, non-aromatic)."
      },
      "C": {
        "why": "Nitrogen is one of the six atoms forming pyridine's ring, not an external substituent.",
        "counter": "Benzene is homocyclic aromatic; pyridine replaces one ring CH with N."
      }
    },
    "rule": "Homocyclic = all ring atoms C; heterocyclic = N/O/S etc. in ring. Pyridine is heterocyclic AND aromatic."
  },
  "chem-c13-12": {
    "trapPerOption": {
      "A": {
        "why": "Routine Lassaigne tests identify N, S and X indirectly; oxygen is not measured by leftover-sodium titration here.",
        "counter": "The fusion extract supplies ionic CN⁻, S²⁻ and X⁻ for characteristic precipitation/colour tests."
      },
      "C": {
        "why": "Sodium fusion destroys the original molecular structure rather than purifying it for melting-point analysis.",
        "counter": "Its goal is elemental conversion into testable inorganic ions, not compound identification by melting point."
      },
      "D": {
        "why": "If those covalent bonds stayed intact, ordinary ionic reagents such as AgNO₃ would not respond reliably.",
        "counter": "Reactive metallic sodium cleaves the organic framework and forms ionic sodium salts."
      }
    },
    "rule": "Lassaigne fusion converts covalent N/S/X into ionic NaCN/Na₂S/NaX so classic inorganic ion tests work."
  },
  "chem-c15-01": {
    "trapPerOption": {
      "A": {
        "why": "This ignores the first-order dependence on alkyl halide explicitly given in the rate law.",
        "counter": "SN2 rate depends on both [R–X] and [Nu⁻]: 2 × 2 = 4."
      },
      "C": {
        "why": "The rate constant k stays fixed at constant temperature; it never cancels concentration increases.",
        "counter": "Overall order is two, so doubling both reactants multiplies rate by 2²."
      },
      "D": {
        "why": "A first-power substrate concentration cannot produce a cubic dependence.",
        "counter": "Total order is 1 + 1 = 2, not three."
      }
    },
    "rule": "SN2: rate = k[R–X][Nu]; doubling both reactants gives 4× rate. SN1 would depend on [R–X] only."
  },
  "chem-c15-02": {
    "trapPerOption": {
      "A": {
        "why": "Three bulky methyl groups block the backside approach required by an SN2 transition state.",
        "counter": "Tertiary halides are effectively unreactive by ordinary SN2 despite forming stable carbocations under SN1 conditions."
      },
      "B": {
        "why": "The secondary α-carbon is substantially more crowded than a methyl carbon.",
        "counter": "Two alkyl groups impede backside attack; methyl/primary substrates are faster."
      },
      "C": {
        "why": "Although primary and reactive, its β-methyl group creates more steric hindrance than bromomethane's three H atoms.",
        "counter": "The SN2 steric order is methyl > 1° > 2° >> 3°."
      }
    },
    "rule": "For SN2, think crowding at the reaction carbon: methyl > 1° > 2° >> 3° (opposite to SN1 carbocation stability)."
  },
  "chem-c15-03": {
    "trapPerOption": {
      "B": {
        "why": "Polar protic methanol dissolves many ionic salts and strongly solvates ions through O–H hydrogen bonding.",
        "counter": "The problem is over-solvation of anions in protic solvent, not total inability to solvate ions."
      },
      "C": {
        "why": "DMSO is polar, and a primary ethyl carbocation is not stabilized into a favourable SN1 route.",
        "counter": "Polar aprotic media speed SN2 by activating the anionic nucleophile without requiring ionization first."
      },
      "D": {
        "why": "A nucleophile cannot turn into an unrelated Lewis-acid electrophile by changing solvent.",
        "counter": "CN⁻ remains the attacking Lewis base; solvent changes its solvation shell and effective reactivity."
      }
    },
    "rule": "Polar aprotic (DMSO, DMF, acetone) favours SN2; polar protic often H-bonds anions and can favour SN1 solvolysis."
  },
  "chem-c15-04": {
    "trapPerOption": {
      "A": {
        "why": "Classification counts carbons attached to the α-carbon, not the groups on the neighbouring β-carbon.",
        "counter": "The α-carbon is –CH₂Br attached to only one carbon, so neopentyl bromide is primary."
      },
      "B": {
        "why": "Requiring a carbocation describes SN1, not the concerted SN2 mechanism.",
        "counter": "SN2 has no carbocation intermediate; its failure here is steric blockage of backside attack."
      },
      "D": {
        "why": "An alkyl C–Br bond is polar covalent, and ionic character would not explain the unique neopentyl slowdown.",
        "counter": "Compare neopentyl with ordinary primary bromides: the remote bulky group changes steric accessibility."
      }
    },
    "rule": "SN2 steric hindrance includes β-branching: neopentyl is formally 1° but behaves as very slow SN2."
  },
  "chem-c15-05": {
    "trapPerOption": {
      "B": {
        "why": "Mandatory single-step backside attack predicts inversion for SN2, not the stated SN1 solvolysis.",
        "counter": "SN1 separates leaving-group departure from nucleophilic capture through a planar intermediate."
      },
      "C": {
        "why": "Secondary substrates can undergo SN1, especially in polar protic solvents with a weak nucleophile such as water.",
        "counter": "The carbocation intermediate is accessible enough for competing SN1 solvolysis."
      },
      "D": {
        "why": "A carbocation carbon is trigonal planar sp², not a rigid substituted tetrahedron.",
        "counter": "Two faces become available; tight ion pairing may give slight excess inversion, not complete retention."
      }
    },
    "rule": "Stereochemistry fingerprint: SN2 = inversion (Walden); SN1 = planar carbocation → extensive racemization."
  },
  "chem-c15-06": {
    "trapPerOption": {
      "A": {
        "why": "This is the unrearranged product from direct capture at the original primary carbon.",
        "counter": "The question specifies a 1,2-methyl shift that converts the unstable primary cation into a tertiary one."
      },
      "B": {
        "why": "This formula has a secondary alcohol carbon rather than the tertiary alcohol centre created by methyl migration.",
        "counter": "After rearrangement the positive carbon is bonded to ethyl and two methyl groups, giving a tertiary alcohol."
      },
      "D": {
        "why": "This retains only four carbons in the original branched skeleton and ignores both ring-free methyl migration and hydration.",
        "counter": "Neopentyl rearrangement gives a five-carbon 2-methylbutyl skeleton and water capture gives an alcohol."
      }
    },
    "rule": "SN1 always check rearrangement: neopentyl cation undergoes 1,2-methyl shift → tertiary 2-methylbutan-2-yl cation."
  },
  "chem-c15-07": {
    "trapPerOption": {
      "A": {
        "why": "Dehydrohalogenation removes H and Br, not a whole carbon from the five-carbon skeleton.",
        "counter": "Count carbons: C₅H₁₁Br must form a C₅H₁₀ alkene."
      },
      "B": {
        "why": "Ethanolic KOH supplies ethoxide/base for elimination, not warm dilute aqueous hydroxide for substitution.",
        "counter": "Hot alcoholic base favours E2 alkene formation rather than alcohol substitution."
      },
      "C": {
        "why": "This reverses alkene stability and labels the Hofmann-type minor product as Zaitsev major.",
        "counter": "Removing a β-H from CH₃ gives minor terminal alkene; removing the CH₂ β-H gives the more substituted major alkene."
      }
    },
    "rule": "Hot alcoholic KOH → E2; with a small base, more substituted Zaitsev alkene is major, less substituted Hofmann alkene minor."
  },
  "chem-c15-08": {
    "trapPerOption": {
      "A": {
        "why": "This swaps the solvent/base conditions and therefore swaps the competing reaction types.",
        "counter": "Aqueous hydroxide substitutes to alcohol; hot alcoholic base eliminates HBr to alkene."
      },
      "C": {
        "why": "Simple hydrolysis does not move –OH to C-1, and one dehydrohalogenation of a mono-halide makes an alkene, not alkyne.",
        "counter": "CH₃CHBrCH₃ → CH₃CH(OH)CH₃ or CH₃CH=CH₂; no triple bond forms in one elimination."
      },
      "D": {
        "why": "KOH is not an oxidant or reducing agent, and a secondary halide does not become an aldehyde here.",
        "counter": "Track substitution versus elimination, not unrelated carbonyl redox reactions."
      }
    },
    "rule": "Aqueous KOH = substitution (R–OH); hot alcoholic KOH = elimination (alkene + HBr)."
  },
  "chem-c15-09": {
    "trapPerOption": {
      "A": {
        "why": "High electronegativity increases bond polarity, not leaving-group ability; C–F is short and very strong.",
        "counter": "F⁻ is also the strongest conjugate base among halides, making it the poorest halide leaving group."
      },
      "B": {
        "why": "Changing X changes the bond broken in both SN1 and SN2 and therefore changes activation energy.",
        "counter": "Compare C–X bond enthalpies: C–F > C–Cl > C–Br > C–I."
      },
      "C": {
        "why": "Atomic size increases down Group 17: iodine is the largest halogen here, not the smallest.",
        "counter": "Iodine's large size gives a long, weak C–I bond and a polarizable, stable I⁻ leaving group."
      }
    },
    "rule": "Leaving-group/reactivity order RI > RBr > RCl > RF follows weak C–X bonds and stable X⁻, not electronegativity alone."
  },
  "chem-c15-10": {
    "trapPerOption": {
      "A": {
        "why": "Two C₁ fragments contain only two carbons in total and form ethane.",
        "counter": "Wurtz doubles the alkyl carbon count: two C₂ groups → C₄ butane."
      },
      "B": {
        "why": "Wurtz couples alkyl groups without deleting their carbons; two C₃ groups give hexane.",
        "counter": "Use R–X where R is half the desired symmetrical alkane's carbon skeleton."
      },
      "D": {
        "why": "Different halides give statistical self- and cross-coupled products; C₁ + C₂ cross-coupling gives propane anyway.",
        "counter": "Wurtz is cleanest for symmetrical alkanes using a single alkyl halide."
      }
    },
    "rule": "Wurtz: 2 R–X + 2 Na/dry ether → R–R; ideal for a symmetrical alkane with twice the carbons of R."
  },
  "chem-c15-11": {
    "trapPerOption": {
      "B": {
        "why": "CO₂ contributes its carbonyl carbon to the new C–C bond; simple hydrolysis without CO₂ would give methane, not methanol.",
        "counter": "RMgX + CO₂ → RCO₂MgX → RCO₂H after acidification."
      },
      "C": {
        "why": "A carboxylate retains both CO₂ oxygens and acid hydrolysis yields a carboxylic acid, not an aldehyde.",
        "counter": "The product is CH₃CO₂H with two oxygens on the newly introduced carbon."
      },
      "D": {
        "why": "Water protonates a Grignard reagent and wastes it, whereas dry CO₂ is an electrophilic carbonyl substrate.",
        "counter": "The nucleophilic methyl carbon attacks CO₂ carbon and forms a new C–C bond."
      }
    },
    "rule": "Grignard + dry CO₂, then H₃O⁺ → carboxylic acid with one extra carbon; Grignard + H₂O → alkane (reagent destroyed)."
  },
  "chem-c15-12": {
    "trapPerOption": {
      "A": {
        "why": "An aromatic ring carbon is sp², not primary sp³, and the observed reactivity is lower rather than higher.",
        "counter": "Aryl halides resist both standard substitution mechanisms for structural reasons."
      },
      "C": {
        "why": "Pure chlorobenzene is a stable covalent liquid and does not spontaneously eliminate HCl into an aryne under storage.",
        "counter": "A chlorine lone pair delocalizes into the ring, strengthening C–Cl rather than expelling HCl."
      },
      "D": {
        "why": "An sp-hybridized aryl cation is highly unstable, so SN1 ionization is strongly unfavourable.",
        "counter": "Harsh conditions force a different pathway (benzyne under very strong base or high T/P Dow chemistry), not easy SN1."
      }
    },
    "rule": "Aryl/vinyl halides resist SN1 & SN2: sp² C–X has resonance/partial π character; aryl cation unstable and backside path blocked."
  },
  "chem-c16-01": {
    "trapPerOption": {
      "A": {
        "why": "An ether C–O–C linkage is not an alkene polymer and does not form simply by cooling ethene.",
        "counter": "Temperature selects two different dehydration modes: bimolecular ether formation versus unimolecular alkene formation."
      },
      "B": {
        "why": "Concentrated H₂SO₄ here is a dehydrating acid catalyst, not the stated selective redox reagent.",
        "counter": "Both products retain ethanol's two-carbon units; track loss of H₂O rather than oxidation/reduction."
      },
      "D": {
        "why": "Acid-catalysed dehydration removes water, not CO₂ or hydrogen with carbon-chain doubling to butane.",
        "counter": "Ether has two ethyl groups joined by oxygen; ethene forms by losing H and OH within one ethanol molecule."
      }
    },
    "rule": "Ethanol + conc. H₂SO₄: ~140 °C → intermolecular ether; ~180 °C → intramolecular ethene (elimination)."
  },
  "chem-c16-02": {
    "trapPerOption": {
      "B": {
        "why": "Butan-1-ol is primary and oxidizes first to butanal, then on further oxidation to butanoic acid.",
        "counter": "A primary alcohol has at least two H atoms on the carbinol carbon and cannot give a ketone directly."
      },
      "C": {
        "why": "The carbinol carbon of a tertiary alcohol has no H to remove during ordinary alcohol oxidation.",
        "counter": "2-Methylpropan-2-ol resists acid dichromate under normal conditions; butan-2-ol gives butanone."
      },
      "D": {
        "why": "This is a primary alcohol and oxidation preserves its branched 2-methylpropyl skeleton, not straight-chain butanone.",
        "counter": "It would give 2-methylpropanal and then 2-methylpropanoic acid."
      }
    },
    "rule": "Alcohol oxidation map: 1° → aldehyde → acid; 2° → ketone; 3° → resists normal oxidation (no carbinol H)."
  },
  "chem-c16-03": {
    "trapPerOption": {
      "A": {
        "why": "Prolonged reflux with excess oxidant keeps the aldehyde in contact with oxidant and drives it to the acid.",
        "counter": "Use distillation to isolate the aldehyde; reflux/excess oxidant is the standard route to carboxylic acid."
      },
      "B": {
        "why": "LiAlH₄ is a reducing agent used for carbonyl/acid reduction, not an oxidant for alcohols.",
        "counter": "The desired transformation alcohol → aldehyde is oxidation and needs an oxidizing agent."
      },
      "C": {
        "why": "Catalytic hydrogenation adds hydrogen to unsaturated groups; it cannot create the aldehyde C=O.",
        "counter": "Removing hydrogen/adding oxygen is oxidation, achieved here with acidified dichromate and immediate distillation."
      }
    },
    "rule": "1° alcohol → aldehyde: limited oxidant + distil product out; 1° alcohol → acid: excess oxidant + reflux."
  },
  "chem-c16-04": {
    "trapPerOption": {
      "A": {
        "why": "Its hydroxyl-bearing carbon is at the chain end rather than in a CH₃–CH(OH)– unit.",
        "counter": "Oxidation gives butanal, which lacks the CH₃CO– structure needed for haloform cleavage."
      },
      "C": {
        "why": "The OH carbon carries three methyl groups and no carbinol H, so it cannot oxidize to a methyl ketone.",
        "counter": "Iodoform requires CH₃CH(OH)R or CH₃COR; (CH₃)₃COH has neither."
      },
      "D": {
        "why": "Methanol is the common alcohol that cannot supply a two-carbon CH₃–CH(OH)– or CH₃CO– unit.",
        "counter": "Among methanol and ethanol, only ethanol gives iodoform."
      }
    },
    "rule": "Iodoform-positive alcohols contain CH₃–CH(OH)–R (including ethanol, R = H); methyl ketones CH₃–CO–R also respond."
  },
  "chem-c16-05": {
    "trapPerOption": {
      "B": {
        "why": "This is essentially reversed: electron-donating alkyl substitution destabilizes alkoxide, while nitro stabilizes phenoxide.",
        "counter": "More stable conjugate base means stronger acid; NO₂ stabilizes ArO⁻ and bulky alkyl destabilizes RO⁻."
      },
      "C": {
        "why": "This ignores para-NO₂ stabilization of phenoxide and reverses primary versus tertiary alcohol acidity.",
        "counter": "Electron-withdrawing p-NO₂ increases phenol acidity; alcohol acidity falls 1° > 2° > 3°."
      },
      "D": {
        "why": "This forgets resonance stabilization of phenoxide and places 4-nitrophenol below unsubstituted phenol.",
        "counter": "Phenol is more acidic than ethanol, and a para nitro group strengthens phenol further."
      }
    },
    "rule": "Acidity follows conjugate-base stability: EWG on phenol raises acidity; electron-donating/alkyl crowding lowers alcohol acidity."
  },
  "chem-c16-06": {
    "trapPerOption": {
      "A": {
        "why": "Phenol is weaker than carbonic acid and does not liberate CO₂ briskly from NaHCO₃; ethanoic acid does not give phenol's FeCl₃ test.",
        "counter": "Carboxylic acid reacts with HCO₃⁻; phenolic –OH gives the violet Fe(III) complex."
      },
      "B": {
        "why": "Ethanol does not give the characteristic violet neutral-FeCl₃ phenol test, and phenol does react with NaOH.",
        "counter": "Phenol forms sodium phenoxide in NaOH; ethanol is much weaker and remains un-ionized appreciably."
      },
      "D": {
        "why": "Ethanol reacts with Na metal but not NaHCO₃, while ethanoic acid reacts with both Na and NaOH.",
        "counter": "Match all three observations, not just the correct phenol FeCl₃ colour."
      }
    },
    "rule": "Differentiate: –COOH reacts with NaHCO₃ (CO₂); phenol gives violet FeCl₃ and reacts with NaOH; ethanol reacts with Na only of these tests."
  },
  "chem-c16-07": {
    "trapPerOption": {
      "A": {
        "why": "Bromine water supplies Br₂, not nitronium/NO₃⁻, so it introduces bromine rather than nitro groups.",
        "counter": "Picric acid requires nitration with concentrated HNO₃; bromination gives a tribromo product."
      },
      "B": {
        "why": "Phenol undergoes electrophilic aromatic substitution, restoring the aromatic ring rather than simple alkene-like addition.",
        "counter": "Each substitution replaces a ring H with Br and releases HBr while preserving aromaticity."
      },
      "C": {
        "why": "Bromination substitutes on the aromatic ring; it does not chop phenol into a one-carbon alkyl bromide.",
        "counter": "The white solid is an insoluble 2,4,6-trisubstituted phenol."
      }
    },
    "rule": "Phenol + Br₂(aq) → white 2,4,6-tribromophenol; phenol + conc. HNO₃ → yellow picric acid (2,4,6-trinitrophenol)."
  },
  "chem-c16-08": {
    "trapPerOption": {
      "A": {
        "why": "A tertiary alcohol is actually the fastest Lucas substrate and usually turns cloudy almost immediately.",
        "counter": "Immediate turbidity indicates tertiary 2-methylpropan-2-ol, not a five-minute secondary reaction."
      },
      "C": {
        "why": "A primary alcohol is very slow with Lucas reagent at room temperature and generally needs heating.",
        "counter": "No room-temperature turbidity points to primary butan-1-ol; several minutes points to secondary."
      },
      "D": {
        "why": "Methanol has one carbon, is not C₄H₁₀O, and forms neither a tertiary carbocation nor an insoluble tertiary chloride.",
        "counter": "Lucas timing tracks carbocation stability: 3° immediate, 2° minutes, 1° only on heating."
      }
    },
    "rule": "Lucas clock at room temperature: 3° immediate cloudiness, 2° ~5 minutes, 1° no clear reaction until heated."
  },
  "chem-c16-09": {
    "trapPerOption": {
      "A": {
        "why": "Methanal plus CH₃MgBr gives a primary two-carbon alkoxide and hence ethanol after work-up.",
        "counter": "To build (CH₃)₃COH, start with a carbonyl already bearing two methyl groups."
      },
      "C": {
        "why": "Adding a methyl group to ethanal gives secondary propan-2-ol, whose carbinol carbon still has H.",
        "counter": "An aldehyde other than formaldehyde gives a secondary alcohol; a ketone is needed for tertiary."
      },
      "D": {
        "why": "Propanal plus methyl gives butan-2-ol, an unbranched secondary four-carbon alcohol.",
        "counter": "Product skeleton and class both point to propanone + CH₃MgBr → tertiary (CH₃)₃COH."
      }
    },
    "rule": "Grignard alcohol map: HCHO → 1°, other RCHO → 2°, ketone R₂CO → 3° alcohol after H₃O⁺."
  },
  "chem-c16-10": {
    "trapPerOption": {
      "A": {
        "why": "This swaps the common names and carbon counts of the two polyhydric alcohols.",
        "counter": "Glycol has two carbons/two –OH groups; glycerol has three carbons/three –OH groups."
      },
      "B": {
        "why": "Diols and triols are alcohols containing two and three hydroxyl groups respectively.",
        "counter": "Their water miscibility and high boiling/viscosity arise from extensive O–H hydrogen bonding."
      },
      "C": {
        "why": "Glycerol has three carbons and three oxygens; glycol has two oxygens, and ethanal is an aldehyde.",
        "counter": "Count both carbon and –OH groups before assigning polyhydric alcohol names."
      }
    },
    "rule": "Glycol = ethane-1,2-diol (2 C, 2 OH, antifreeze); glycerol = propane-1,2,3-triol (3 C, 3 OH, viscous/hygroscopic)."
  },
  "chem-c16-11": {
    "trapPerOption": {
      "B": {
        "why": "An alkene copolymer contains neither phenol rings nor methanal-derived methylene bridges and is typically thermoplastic.",
        "counter": "Bakelite is a phenolic condensation resin, not a polyalkene."
      },
      "C": {
        "why": "Simple phenol/carboxylic-acid esterification is not the Bakelite repeat-unit synthesis.",
        "counter": "Methanal links activated ortho/para positions of phenol through –CH₂– bridges to build a network."
      },
      "D": {
        "why": "Methanal contains carbon and oxygen and cannot become an all-carbon polyethene chain by itself.",
        "counter": "Bakelite needs both phenol and HCHO, with water eliminated during curing."
      }
    },
    "rule": "Bakelite = phenol + methanal (HCHO) condensation → cross-linked thermoset; not an alkene addition polymer."
  },
  "chem-c16-12": {
    "trapPerOption": {
      "A": {
        "why": "At the azeotropic composition vapour and liquid have the same composition, so ordinary distillation cannot enrich ethanol further.",
        "counter": "A drying agent or another azeotrope-breaking method is required beyond simple fractional distillation."
      },
      "B": {
        "why": "Sodium reacts vigorously with ethanol as well as water, consuming the desired alcohol and releasing H₂.",
        "counter": "CaO reacts with water to form Ca(OH)₂ without destroying ethanol as sodium would."
      },
      "D": {
        "why": "Ethanol is a water-miscible liquid at room temperature, not a solid that precipitates on dilution.",
        "counter": "Quicklime chemically traps water; subsequent distillation separates absolute ethanol from solid Ca(OH)₂."
      }
    },
    "rule": "95.6% ethanol–water is an azeotrope: dry rectified spirit over CaO (quicklime), then distil for absolute alcohol."
  }
};
