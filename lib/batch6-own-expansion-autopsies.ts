// Per-option distractor autopsies for Batch t6-batch6-thin-decks (120 original items).
// Generated from the same records as the two bank files to lock traps to balanced keys.

import type { DistractorAutopsy } from "./distractor-autopsies.ts"

export const BATCH6_OWN_EXPANSION_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "chem-b6-c07-01": {
    "trapPerOption": {
      "A": {
        "why": "This divides the reaction rate by a stoichiometric coefficient of 2 that is not part of the given rate-law evaluation.",
        "counter": "The supplied rate law already defines the reaction rate; no extra factor of 1/2 is requested."
      },
      "C": {
        "why": "This multiplies the calculated reaction rate by an unnecessary stoichiometric factor of 2.",
        "counter": "A coefficient of 2 in a balanced equation does not justify multiplying a given rate law by 2."
      },
      "D": {
        "why": "This uses [X] without squaring it and effectively multiplies by the wrong concentration power.",
        "counter": "Substitute both powers explicitly: 3.0 × 0.040 × 0.10 = 0.012."
      }
    },
    "rule": "Evaluate each concentration with its experimental order before multiplying by k."
  },
  "chem-b6-c07-02": {
    "trapPerOption": {
      "A": {
        "why": "These are the units for a second-order, not a third-order, rate constant.",
        "counter": "Second order leaves one concentration factor to cancel; third order leaves two."
      },
      "B": {
        "why": "This inverts the concentration part of the required units.",
        "counter": "Concentration³ must be cancelled, so concentration⁻² belongs in k."
      },
      "C": {
        "why": "This cancels four concentration factors as though the reaction were fourth order.",
        "counter": "For overall order n, k contains (mol·dm⁻³)¹⁻ⁿ·s⁻¹; n = 3 gives dm⁶·mol⁻²·s⁻¹."
      }
    },
    "rule": "For overall order n, k has concentration units raised to the power 1 − n."
  },
  "chem-b6-c07-03": {
    "trapPerOption": {
      "B": {
        "why": "This applies a first-order-style concentration-independent intuition in the wrong direction.",
        "counter": "For second order, t½ = 1/(k[A]₀), so doubling [A]₀ shortens t½."
      },
      "C": {
        "why": "Constant half-life is a diagnostic property of first-order kinetics only.",
        "counter": "Second-order successive half-lives lengthen as concentration falls."
      },
      "D": {
        "why": "This confuses the instantaneous rate's concentration² dependence with the half-life formula.",
        "counter": "Although initial rate rises fourfold, t½ for rate = k[A]² varies as 1/[A]₀."
      }
    },
    "rule": "First-order t½ is constant; single-reactant second-order t½ equals 1/(k[A]₀)."
  },
  "chem-b6-c07-04": {
    "trapPerOption": {
      "A": {
        "why": "This divides the concentration ratio by time without using the full change in ln[A].",
        "counter": "The slope is (−3.00 + 1.00)/(50 − 10) = −0.050 s⁻¹."
      },
      "B": {
        "why": "This inserts ln 2 even though no half-life is being calculated.",
        "counter": "ln 2 is used only after k is known to obtain t½ = 0.693/k."
      },
      "D": {
        "why": "This uses the reciprocal of elapsed time and drops the logarithmic change.",
        "counter": "k is the negative slope of ln[A] versus time, not 1/Δt."
      }
    },
    "rule": "A first-order ln[A]–time graph has intercept ln[A]₀ and slope −k."
  },
  "chem-b6-c07-05": {
    "trapPerOption": {
      "A": {
        "why": "This makes a tenfold decimal error when multiplying 6000 by 8.314.",
        "counter": "6000 × 8.314 = 49,884 J·mol⁻¹, which is approximately 49.9 kJ·mol⁻¹."
      },
      "B": {
        "why": "This divides R by the slope magnitude instead of multiplying by it.",
        "counter": "Rearrange slope = −Eₐ/R to Eₐ = −R × slope."
      },
      "D": {
        "why": "This divides 6000 by R and treats the reciprocal relationship incorrectly.",
        "counter": "R multiplies the magnitude of the Arrhenius-plot slope; it is not the divisor."
      }
    },
    "rule": "On ln k versus 1/T, slope = −Eₐ/R; multiply its magnitude by R."
  },
  "chem-b6-c07-06": {
    "trapPerOption": {
      "B": {
        "why": "This compares peak heights rather than the activation barrier measured from each step's starting minimum.",
        "counter": "Step 2 starts at the +40 intermediate, so its barrier is 100 − 40 = 60, smaller than 70."
      },
      "C": {
        "why": "This measures step 2's barrier from the products' zero reference instead of from the intermediate.",
        "counter": "Activation energy for step 2 is TS2 minus the intermediate energy: 100 − 40 = 60."
      },
      "D": {
        "why": "Elementary steps need not proceed at equal rates; a slow bottleneck controls the overall rate.",
        "counter": "With comparable pre-exponential factors, the larger activation barrier is the slower step."
      }
    },
    "rule": "Measure each activation barrier from its own starting minimum, not from a shared zero."
  },
  "chem-b6-c07-07": {
    "trapPerOption": {
      "A": {
        "why": "This leaves an intermediate in the final rate law even though its concentration is set by A and B.",
        "counter": "Substitute [I] = K[A][B] so the observable reactants determine the rate."
      },
      "B": {
        "why": "This omits species C even though C participates in the slow elementary step.",
        "counter": "The slow step gives rate = k[I][C], so first-order dependence on C remains."
      },
      "C": {
        "why": "This divides by the equilibrium constant instead of using the equilibrium expression for [I].",
        "counter": "Because [I] = K[A][B], K appears in the numerator of the predicted rate law."
      }
    },
    "rule": "For a fast pre-equilibrium, replace the intermediate using K before writing the observable rate law."
  },
  "chem-b6-c07-08": {
    "trapPerOption": {
      "A": {
        "why": "Cancellation alone does not distinguish the two roles; their sequence of formation and consumption does.",
        "counter": "X is present at the start and returns later, whereas I is formed first and consumed later."
      },
      "C": {
        "why": "An intermediate is not a catalyst merely because it cancels from the net equation.",
        "counter": "I is created within the mechanism and destroyed before the end; it is not regenerated."
      },
      "D": {
        "why": "Nothing in the steps shows inhibition, and a regenerated catalyst normally accelerates a pathway.",
        "counter": "Classification follows formation/consumption order, not absence from the overall products."
      }
    },
    "rule": "Catalyst: consumed then regenerated. Intermediate: formed then consumed."
  },
  "chem-b6-c07-09": {
    "trapPerOption": {
      "B": {
        "why": "A large excess of B removes changing [B], not the first-order dependence on A.",
        "counter": "rate = (k[B]₀)[A], which is pseudo-first-order, not zero-order."
      },
      "C": {
        "why": "This ignores that [B] is effectively a constant multiplier during the experiment.",
        "counter": "The observed decay of A follows ln[A] = ln[A]₀ − k[B]₀t."
      },
      "D": {
        "why": "This freezes both concentrations at their initial values even though A is being consumed.",
        "counter": "[B] stays nearly constant, but falling [A] continuously lowers the rate."
      }
    },
    "rule": "A reactant in large excess turns its changing concentration into a constant inside kobs."
  },
  "chem-b6-c07-10": {
    "trapPerOption": {
      "A": {
        "why": "Collision success is not determined by forcing ΔH to be positive; exothermic reactions can also have barriers.",
        "counter": "ΔH compares initial and final states, whereas successful collision requires Eₐ and orientation."
      },
      "B": {
        "why": "Molecules in a gas have a Maxwell–Boltzmann distribution and need not have identical energies.",
        "counter": "The pair needs sufficient energy along the reaction coordinate, not identical molecular speeds."
      },
      "D": {
        "why": "There is no rule requiring all molecules to collide before any product can form.",
        "counter": "Product forms whenever an individual collision meets the energy and geometry requirements."
      }
    },
    "rule": "An effective collision needs energy at least Eₐ and productive molecular orientation."
  },
  "chem-b6-c07-11": {
    "trapPerOption": {
      "A": {
        "why": "This makes a factor-of-two arithmetic error in ΔA/εl or Δt.",
        "counter": "Δ[P] = 0.25/500 = 5.0 × 10⁻⁴ M; dividing by 50 s gives 1.0 × 10⁻⁵ M·s⁻¹."
      },
      "C": {
        "why": "This divides the absorbance change directly by time without converting absorbance to concentration.",
        "counter": "Absorbance is dimensionless; εl is needed to convert ΔA into Δ[P]."
      },
      "D": {
        "why": "This uses 0.25/50 = 0.005 and again omits the calibration factor εl.",
        "counter": "First calculate Δ[P] = ΔA/(εl), then divide by the time interval."
      }
    },
    "rule": "Convert a spectrophotometric signal to concentration before dividing by time."
  },
  "chem-b6-c07-12": {
    "trapPerOption": {
      "A": {
        "why": "Temperature affects molecular energy in both directions of a reversible pathway.",
        "counter": "Arrhenius temperature dependence applies to both forward and reverse rate constants."
      },
      "B": {
        "why": "Heating does not lower the potential-energy barriers in the way a catalyst does.",
        "counter": "The barriers remain approximately unchanged; the high-energy molecular fraction increases."
      },
      "C": {
        "why": "This contradicts the explicit temperature dependence in k = Ae⁻ᴱᵃ/ᴿᵀ.",
        "counter": "Concentration enters the rate law separately; k itself rises with temperature."
      }
    },
    "rule": "Heating speeds both directions of a reversible reaction; ΔH determines which equilibrium side is favoured."
  },
  "chem-b6-c17-01": {
    "trapPerOption": {
      "A": {
        "why": "Equal carbon count does not give ketones an aldehydic hydrogen or the same ease of oxidation.",
        "counter": "Aldehydes oxidise readily to acids; ketones resist cleavage under ordinary mild conditions."
      },
      "C": {
        "why": "This reverses the functional-group reactivity and the direction of redox.",
        "counter": "Dichromate is an oxidant, and propanal is the easily oxidised partner."
      },
      "D": {
        "why": "An aldehyde is at an intermediate oxidation level and can still gain oxygen at the carbonyl carbon.",
        "counter": "R–CHO oxidises to R–COOH while reducing Cr(VI) to green Cr(III)."
      }
    },
    "rule": "Aldehydes oxidise readily to carboxylic acids; ketones resist mild oxidation."
  },
  "chem-b6-c17-02": {
    "trapPerOption": {
      "A": {
        "why": "Wolff–Kishner also removes the carbonyl oxygen but uses hydrazine and strong base, not acidic Zn(Hg).",
        "counter": "Choose Clemmensen for acidic conditions; Wolff–Kishner for strongly basic conditions."
      },
      "B": {
        "why": "Cannizzaro is disproportionation of an aldehyde without α-hydrogen in concentrated alkali.",
        "counter": "It produces an alcohol and a carboxylate, not a methylene group from a ketone."
      },
      "C": {
        "why": "Aldol chemistry joins enolisable carbonyl molecules and retains a carbonyl or forms an enal/enone.",
        "counter": "It forms a new C–C bond rather than completely deoxygenating C=O to CH₂."
      }
    },
    "rule": "C=O to CH₂: Clemmensen uses Zn(Hg)/HCl; Wolff–Kishner uses NH₂NH₂/KOH."
  },
  "chem-b6-c17-03": {
    "trapPerOption": {
      "B": {
        "why": "Hydride is a reducing nucleophile here, not an oxidant, and aldehydic C–H is not acidic in this way.",
        "counter": "Hydride addition followed by protonation converts CH₃CHO into CH₃CH₂OH."
      },
      "C": {
        "why": "This reverses the polarity of the carbonyl group.",
        "counter": "Oxygen is δ⁻ and carbon is δ⁺, so nucleophilic H⁻ attacks carbon as electrons move to oxygen."
      },
      "D": {
        "why": "Metal-hydride reduction of an aldehyde does not dehydrate it to an alkene.",
        "counter": "The carbonyl π bond is reduced while the C–C skeleton remains intact."
      }
    },
    "rule": "Metal hydrides add H⁻ to carbonyl carbon; work-up protonates the resulting alkoxide."
  },
  "chem-b6-c17-04": {
    "trapPerOption": {
      "A": {
        "why": "Cyanide catalyses addition without removing oxygen or producing an alkene.",
        "counter": "The product is a cyanohydrin containing both –OH and –CN on the former carbonyl carbon."
      },
      "B": {
        "why": "Neutral HCN is a weak nucleophile compared with its conjugate base CN⁻.",
        "counter": "Protonation shifts HCN ⇌ H⁺ + CN⁻ left, suppressing the attacking species."
      },
      "D": {
        "why": "Adding a trace salt does not change propanone's molecular mass or explain the nucleophilic step.",
        "counter": "The effect is chemical generation of CN⁻, not a molecular-mass change."
      }
    },
    "rule": "Cyanohydrin formation needs nucleophilic CN⁻; excessive acid suppresses it."
  },
  "chem-b6-c17-05": {
    "trapPerOption": {
      "A": {
        "why": "This is the hemiacetal intermediate, which retains one –OH and one –OC₂H₅ group.",
        "counter": "Excess dry alcohol and acid replace the hemiacetal OH by a second ethoxy group."
      },
      "B": {
        "why": "This is an ester produced from an acid derivative and alcohol, not from carbonyl addition.",
        "counter": "Acetal formation changes neither the oxidation level nor the carbonyl carbon into COO."
      },
      "D": {
        "why": "This ether has lost the carbonyl oxygen and contains only one ethoxy group.",
        "counter": "Two alcohol molecules add overall and one water leaves, giving C(OR)₂ plus two H atoms."
      }
    },
    "rule": "Aldehyde + excess dry ROH/H⁺ gives R′CH(OR)₂ + H₂O via a hemiacetal."
  },
  "chem-b6-c17-06": {
    "trapPerOption": {
      "B": {
        "why": "This double bond is not conjugated with the carbonyl group and does not result from eliminating the β-OH.",
        "counter": "Elimination joins the α and β carbons, giving a C=C conjugated with C=O."
      },
      "C": {
        "why": "This rearranges the carbonyl position instead of removing water from the aldol.",
        "counter": "The aldehyde at C1 stays intact while OH at C3 and an α-H at C2 leave."
      },
      "D": {
        "why": "This additionally reduces the aldehyde group, which dehydration alone does not do.",
        "counter": "Heating the aldol removes H₂O but retains –CHO."
      }
    },
    "rule": "Aldol dehydration removes β-OH and α-H to form a conjugated enal or enone."
  },
  "chem-b6-c17-07": {
    "trapPerOption": {
      "A": {
        "why": "This reverses the normal hydride-donor role of methanal in the crossed Cannizzaro reaction.",
        "counter": "Methanal is preferentially oxidised to methanoate while benzaldehyde is reduced to C₆H₅CH₂OH."
      },
      "B": {
        "why": "Crossed Cannizzaro with methanal is useful precisely because selective hydride transfer predominates.",
        "counter": "Methanal's high reactivity toward OH⁻ makes it the favoured hydride donor."
      },
      "C": {
        "why": "Neither aldehyde has an α-hydrogen from which base could generate an enolate.",
        "counter": "Without enolate formation, concentrated base drives Cannizzaro rather than aldol condensation."
      }
    },
    "rule": "In crossed Cannizzaro with HCHO, formaldehyde usually becomes formate and reduces the other aldehyde."
  },
  "chem-b6-c17-08": {
    "trapPerOption": {
      "A": {
        "why": "Both are aldehydes and both contain C=O, so both form 2,4-dinitrophenylhydrazones.",
        "counter": "2,4-DNPH detects a carbonyl group but cannot distinguish these two aldehydes."
      },
      "C": {
        "why": "This reverses the chemistry; the ring is not what reduces Tollens' reagent.",
        "counter": "Both aldehydic –CHO groups can give a positive Tollens test."
      },
      "D": {
        "why": "Ordinary aldehydes are not sufficiently acidic to liberate CO₂ from NaHCO₃.",
        "counter": "Neither aldehyde gives the carboxylic-acid hydrogencarbonate test."
      }
    },
    "rule": "Self-aldol requires an α-hydrogen; 2,4-DNPH and Tollens do not separate two aldehydes."
  },
  "chem-b6-c17-09": {
    "trapPerOption": {
      "B": {
        "why": "Pentan-3-one has two ethyl groups and lacks the CH₃–CO– unit required for iodoform cleavage.",
        "counter": "CH₃CH₂COCH₂CH₃ gives no iodoform under the standard test."
      },
      "C": {
        "why": "A terminal methyl somewhere in the chain is insufficient unless it is directly attached to C=O or oxidisable to that unit.",
        "counter": "Only CH₃COCH₂CH₂CH₃ has the required acetyl CH₃–CO– group."
      },
      "D": {
        "why": "The iodoform reaction cleaves off the methyl carbon as CHI₃.",
        "counter": "Removing one carbon from the five-carbon methyl ketone leaves the four-carbon butanoate/butanoic acid."
      }
    },
    "rule": "The iodoform test requires CH₃–CO– (or an oxidisable CH₃–CH(OH)–) group."
  },
  "chem-b6-c17-10": {
    "trapPerOption": {
      "A": {
        "why": "The need for immediate distillation depends on preventing further oxidation, not an absolute inability to distil.",
        "counter": "Ketones can be distilled; reflux is safe here mainly because mild oxidation stops at the ketone."
      },
      "B": {
        "why": "Oxidation of butan-2-ol retains oxygen as C=O rather than producing an alkane.",
        "counter": "CH₃CH(OH)CH₂CH₃ becomes CH₃COCH₂CH₃."
      },
      "D": {
        "why": "Dichromate is an oxidising agent, not a reducing agent for carbonyls.",
        "counter": "It removes hydrogen from the secondary alcohol to form the ketone."
      }
    },
    "rule": "Primary alcohol → aldehyde (distil to avoid acid); secondary alcohol → ketone (reflux is suitable)."
  },
  "chem-b6-c17-11": {
    "trapPerOption": {
      "A": {
        "why": "Propanal has one alkyl group and one H on carbonyl carbon, whereas propanone has two alkyl groups.",
        "counter": "Two +I methyl groups in propanone reduce carbonyl δ⁺ and hinder attack."
      },
      "C": {
        "why": "Both carbonyl carbons are sp² and approximately trigonal planar before addition.",
        "counter": "Reactivity differs mainly in electronic δ⁺ and steric accessibility, not planarity."
      },
      "D": {
        "why": "An aldehydic –CHO is not an alcohol and has no hydroxyl group.",
        "counter": "Propanal's structure is CH₃CH₂CHO; its enhanced reactivity comes from H versus CH₃ substitution."
      }
    },
    "rule": "More alkyl substitution on C=O usually slows nucleophilic addition by +I donation and steric hindrance."
  },
  "chem-b6-c17-12": {
    "trapPerOption": {
      "A": {
        "why": "This would require reduction and C–O coupling rather than acetal hydrolysis.",
        "counter": "Water and acid reverse acetal formation, restoring C=O and releasing two ROH molecules."
      },
      "B": {
        "why": "Dilute aqueous acid hydrolyses the acetal but is not an oxidising reagent.",
        "counter": "The restored carbonyl compound is propanone, not propanoic acid."
      },
      "C": {
        "why": "Acetal hydrolysis retains one oxygen as the carbonyl group instead of eliminating both.",
        "counter": "The net reverse reaction is (CH₃)₂C(OCH₃)₂ + H₂O → (CH₃)₂CO + 2CH₃OH."
      }
    },
    "rule": "Acetals resist base but hydrolyse in aqueous acid to carbonyl compound + two alcohol molecules."
  },
  "chem-b6-c19-01": {
    "trapPerOption": {
      "A": {
        "why": "Thermosets are held by strong covalent bonds, including cross-links, rather than lacking covalent bonding.",
        "counter": "Heating cannot reversibly slide chains past one another when a covalent network locks them together."
      },
      "C": {
        "why": "More covalent cross-linking restricts chain movement and reduces remouldability.",
        "counter": "Thermoplastics soften because heating weakens intermolecular attractions between separable chains."
      },
      "D": {
        "why": "Colour cannot account for the fundamental mechanical response to repeated heating.",
        "counter": "The key distinction is linear/branched thermoplastic chains versus a thermoset network."
      }
    },
    "rule": "Reversible softening reflects separable chains; permanent covalent cross-links produce a thermoset."
  },
  "chem-b6-c19-02": {
    "trapPerOption": {
      "A": {
        "why": "Vulcanisation modifies a polymer network without destroying the entire hydrocarbon backbone.",
        "counter": "Controlled sulfur bridges connect chains and improve mechanical strength."
      },
      "B": {
        "why": "Vulcanisation does not convert a hydrocarbon rubber into an ester-linked polymer.",
        "counter": "Cross-links form at reactive sites while the material remains a sulfur-cross-linked hydrocarbon elastomer."
      },
      "C": {
        "why": "An unreactive colourant would not explain reduced tackiness and greater elastic recovery.",
        "counter": "The property change comes from chemical cross-linking between neighbouring chains."
      }
    },
    "rule": "Vulcanisation introduces sulfur cross-links that turn tacky rubber into a resilient elastomer."
  },
  "chem-b6-c19-03": {
    "trapPerOption": {
      "B": {
        "why": "This corresponds to dividing 56,000 by 56 rather than by the repeat-unit mass 28.",
        "counter": "The polymer mass divided by one C₂H₄ unit gives 56,000/28 = 2,000."
      },
      "C": {
        "why": "This treats each carbon atom as a complete repeating unit with an effective mass of 14.",
        "counter": "The stated repeat unit contains two CH₂ groups, so its mass is 28, not 14."
      },
      "D": {
        "why": "This divides by two as though only the number of carbon atoms were required.",
        "counter": "Degree of polymerisation counts repeat units –[C₂H₄]–, not individual carbon atoms."
      }
    },
    "rule": "Degree of polymerisation = average polymer molar mass ÷ repeat-unit molar mass."
  },
  "chem-b6-c19-04": {
    "trapPerOption": {
      "A": {
        "why": "This assumes one water is lost per residue, overlooking the two unjoined ends of a single linear chain.",
        "counter": "A chain of n residues has n − 1 internal peptide links."
      },
      "B": {
        "why": "This adds an extra condensation beyond the bonds needed to join 150 residues.",
        "counter": "Two residues need one bond, three need two, so 150 need 149."
      },
      "D": {
        "why": "This doubles the bond count by counting two water molecules per peptide bond.",
        "counter": "Each –CO–NH– link forms with loss of one H₂O molecule overall."
      }
    },
    "rule": "One linear chain from n bifunctional monomers contains n − 1 new intermonomer links."
  },
  "chem-b6-c19-05": {
    "trapPerOption": {
      "A": {
        "why": "These describe chloroethene and PVC, not styrene and polystyrene.",
        "counter": "Polystyrene carries a phenyl substituent, not a chlorine atom, on alternate backbone carbons."
      },
      "B": {
        "why": "Benzene's aromatic ring is not the vinyl monomer used for ordinary addition polystyrene.",
        "counter": "Styrene is C₆H₅–CH=CH₂, and its π bond opens without losing hydrogen."
      },
      "D": {
        "why": "This neither balances the stated monomer nor describes addition polymerisation of styrene.",
        "counter": "Polystyrene formation involves C=C addition and no condensation by-product."
      }
    },
    "rule": "Write an addition repeat unit by opening C=C while preserving every substituent."
  },
  "chem-b6-c19-06": {
    "trapPerOption": {
      "B": {
        "why": "These six-carbon and six-carbon monomers produce nylon-6,6 rather than nylon-6,10.",
        "counter": "The second number, 10, requires a ten-carbon dicarboxylic acid."
      },
      "C": {
        "why": "This reverses the convention used in the nylon name.",
        "counter": "In nylon-x,y, x counts diamine carbons and y counts diacid carbons."
      },
      "D": {
        "why": "A monoamine cannot repeatedly form amide links at both ends to make this A–A/B–B polyamide.",
        "counter": "Nylon-6,10 uses two bifunctional monomers: a diamine and a dioic acid."
      }
    },
    "rule": "In nylon-x,y, x belongs to the diamine and y to the dicarboxylic acid."
  },
  "chem-b6-c19-07": {
    "trapPerOption": {
      "A": {
        "why": "This interchanges the defining backbone structures of the two polymers.",
        "counter": "PET is a polyester with –COO– links; polyethene is –[CH₂–CH₂]ₙ–."
      },
      "B": {
        "why": "Polyethene is a thermoplastic, and resistance here comes from lacking hydrolysable backbone groups.",
        "counter": "Chain topology and bond susceptibility are separate properties."
      },
      "C": {
        "why": "Interchain hydrogen bonding is not the bond cleaved when a polyester backbone hydrolyses.",
        "counter": "Water cleaves covalent acyl–oxygen ester bonds along each PET chain."
      }
    },
    "rule": "Backbone ester and amide links offer hydrolysis sites that an all-carbon addition backbone lacks."
  },
  "chem-b6-c19-08": {
    "trapPerOption": {
      "A": {
        "why": "Branching normally impedes regular alignment rather than improving crystalline packing.",
        "counter": "LDPE's branches leave more free volume and give lower density and crystallinity."
      },
      "C": {
        "why": "Both HDPE and LDPE are forms of polyethene containing only C and H.",
        "counter": "Their density difference arises from chain architecture and packing, not chlorine."
      },
      "D": {
        "why": "Branching changes chain separation, contact area, crystallinity and density.",
        "counter": "Linear HDPE chains align more efficiently and have stronger cumulative dispersion contacts."
      }
    },
    "rule": "Less branching generally permits tighter polymer packing, higher crystallinity and higher density."
  },
  "chem-b6-c19-09": {
    "trapPerOption": {
      "B": {
        "why": "Consecutive residues are joined by peptide bonds, not by S–S bonds.",
        "counter": "Cleaving disulfides leaves the amino-acid sequence intact."
      },
      "C": {
        "why": "α-helices and β-sheets are maintained mainly by backbone hydrogen bonds.",
        "counter": "Disulfide bridges lock distant parts of a folded chain and belong to tertiary stabilisation."
      },
      "D": {
        "why": "Quaternary structure requires multiple polypeptide subunits.",
        "counter": "An intrachain disulfide directly stabilises the single chain's 3D tertiary fold."
      }
    },
    "rule": "Intrachain cysteine disulfide bridges stabilise tertiary structure; peptide bonds define primary structure."
  },
  "chem-b6-c19-10": {
    "trapPerOption": {
      "A": {
        "why": "Myoglobin also has a definite amino-acid sequence, which is its primary structure.",
        "counter": "Quaternary specifically describes assembly of separate polypeptide subunits."
      },
      "B": {
        "why": "Myoglobin is predominantly α-helical, so absence of secondary structure is false.",
        "counter": "The relevant difference is four associated chains in haemoglobin versus one chain in myoglobin."
      },
      "D": {
        "why": "Both proteins' peptide bonds form through condensation reactions.",
        "counter": "Subunit association after chain synthesis is distinct from peptide-bond formation."
      }
    },
    "rule": "Multiple associated polypeptide chains create quaternary structure; one folded chain cannot have it."
  },
  "chem-b6-c19-11": {
    "trapPerOption": {
      "A": {
        "why": "This swaps the monomer compositions of the two disaccharides.",
        "counter": "Maltose is the glucose–glucose disaccharide; table sugar sucrose contains fructose."
      },
      "C": {
        "why": "A glycosidic linkage can join different monosaccharides as well as identical ones.",
        "counter": "Sucrose is a non-reducing glucose–fructose disaccharide."
      },
      "D": {
        "why": "Glucose plus galactose describes lactose, not sucrose or maltose.",
        "counter": "Remember: lactose = glucose + galactose; maltose = glucose + glucose."
      }
    },
    "rule": "Maltose = glucose + glucose; sucrose = glucose + fructose; lactose = glucose + galactose."
  },
  "chem-b6-c19-12": {
    "trapPerOption": {
      "A": {
        "why": "Triglycerides contain covalent ester, C–C, C–H and C–O bonds, while biopolymers also have covalent backbones.",
        "counter": "Molecular size and covalent bonding alone do not make a substance a polymer."
      },
      "B": {
        "why": "Polyesters such as PET contain many ester bonds and are true condensation polymers.",
        "counter": "The issue is the absence of a many-repeat backbone, not the mere presence of ester bonds."
      },
      "C": {
        "why": "Fatty acids in a triglyceride may differ, and three residues still do not form a long repeating polymer chain.",
        "counter": "A triglyceride has a fixed glycerol-plus-three-acyl architecture rather than degree n of hundreds or thousands."
      }
    },
    "rule": "A large molecule is not automatically a polymer; a polymer has many repeating structural units."
  },
  "phy-b6-p04-01": {
    "trapPerOption": {
      "A": {
        "why": "This is the final angular velocity ω = αt, not the angular displacement.",
        "counter": "From rest, θ = ½αt² = ½ × 4.0 × 25 = 50 rad."
      },
      "C": {
        "why": "This omits the factor ½ in the constant-angular-acceleration displacement equation.",
        "counter": "Average angular velocity is 10 rad·s⁻¹, giving θ = 10 × 5 = 50 rad."
      },
      "D": {
        "why": "This uses αt with an extra factor of two instead of integrating angular acceleration.",
        "counter": "Use θ = ω₀t + ½αt² with ω₀ = 0."
      }
    },
    "rule": "From rest under constant α, θ = ½αt² and ω = αt are different quantities."
  },
  "phy-b6-p04-02": {
    "trapPerOption": {
      "A": {
        "why": "A positive α would speed up rotation in the positive direction rather than stop it.",
        "counter": "ω² − ω₀² = 0 − 400 is negative, so α must be negative."
      },
      "B": {
        "why": "This uses ω₀²/(2θ) incorrectly by a factor of two.",
        "counter": "α = (0 − 20²)/(2 × 40) = −5; average ω = 10 gives t = 40/10 = 4 s."
      },
      "C": {
        "why": "This divides 20 by 40 for α and then fails to use the initial-to-final angular velocity relation consistently.",
        "counter": "Use ω² = ω₀² + 2αθ first, then t = (ω − ω₀)/α."
      }
    },
    "rule": "For uniform angular braking, combine ω² = ω₀² + 2αθ with t = Δω/α."
  },
  "phy-b6-p04-03": {
    "trapPerOption": {
      "B": {
        "why": "This includes only the inward centripetal component rω².",
        "counter": "While speeding up, the rim also has tangential acceleration rα = 12 m·s⁻²."
      },
      "C": {
        "why": "This adds perpendicular acceleration vectors as scalars: 16 + 12.",
        "counter": "Because aₜ and a𝚌 are perpendicular, combine them with √(12² + 16²)."
      },
      "D": {
        "why": "This includes only tangential acceleration and ignores circular motion's inward acceleration.",
        "counter": "Any point on a curved path has a𝚌 = rω² even when α is nonzero."
      }
    },
    "rule": "For non-uniform circular motion, total acceleration is the vector sum of tangential and centripetal parts."
  },
  "phy-b6-p04-04": {
    "trapPerOption": {
      "A": {
        "why": "This measures each mass's distance from an end-to-centre axis as 2.0 m instead of 1.0 m.",
        "counter": "The centre is 1.0 m from each mass, so I = 2 × 2.0 × (1.0)²."
      },
      "B": {
        "why": "This counts only one of the two identical masses or misses a factor of two.",
        "counter": "Moments of inertia add: each mass contributes 2.0 kg·m²."
      },
      "D": {
        "why": "This uses total mass 4 kg at the full rod length 2 m: 4 × 2².",
        "counter": "Use each mass's perpendicular radius to the specified central axis, r = L/2."
      }
    },
    "rule": "Moment of inertia depends on each mass's squared distance from the chosen axis."
  },
  "phy-b6-p04-05": {
    "trapPerOption": {
      "A": {
        "why": "This calculates Iω² without the factor ½ required for rotational kinetic energy.",
        "counter": "Krot = ½Iω² = ½ × 0.50 × 400 = 100 J."
      },
      "B": {
        "why": "This is ½Iω and omits one factor of angular velocity.",
        "counter": "Rotational KE is quadratic in ω, analogous to ½mv²."
      },
      "D": {
        "why": "This squares angular velocity but drops both I's scaling and the factor ½.",
        "counter": "Substitute both I = 0.50 and ω² = 400 into ½Iω²."
      }
    },
    "rule": "Rotational KE uses ½Iω², not Iω or Iω²."
  },
  "phy-b6-p04-06": {
    "trapPerOption": {
      "B": {
        "why": "This halves ω along with I instead of conserving their product.",
        "counter": "I₁ω₁ = I₂ω₂, so reducing I requires ω to increase."
      },
      "C": {
        "why": "Angular speed remains constant only if moment of inertia and external torque conditions leave L and I unchanged.",
        "counter": "Here I changes from 4.0 to 2.0 while L = 12 kg·m²·s⁻¹ stays fixed."
      },
      "D": {
        "why": "This uses inverse proportionality to I² rather than to I.",
        "counter": "Angular momentum is L = Iω, not I²ω."
      }
    },
    "rule": "With zero external torque, Iω stays constant; smaller I means faster rotation."
  },
  "phy-b6-p04-07": {
    "trapPerOption": {
      "A": {
        "why": "This ignores the opposing bearing torque and uses driving torque alone.",
        "counter": "The net torque is 15 × 0.40 − 1.0 = 5.0 N·m, not 6.0 N·m."
      },
      "B": {
        "why": "This subtracts 1.0 N directly from 15 N before converting to torque, mixing units.",
        "counter": "Compute torques first: τdrive = Fr = 6.0 N·m, then subtract 1.0 N·m."
      },
      "C": {
        "why": "This treats the net torque 5.0 N·m as though I were 1.0 kg·m².",
        "counter": "α = τnet/I = 5.0/2.0 = 2.5 rad·s⁻²."
      }
    },
    "rule": "Sum signed torques about the axis first, then apply τnet = Iα."
  },
  "phy-b6-p04-08": {
    "trapPerOption": {
      "A": {
        "why": "This inverts v²/(rg) and gives an angle close to 76°, far too steep for these values.",
        "counter": "The ratio is v²/(rg) = 100/(40 × 10) = 0.25."
      },
      "C": {
        "why": "The frictionless banked-road equation contains tan θ, not sin θ.",
        "counter": "Resolving N gives N cosθ = mg and N sinθ = mv²/r; division yields tanθ."
      },
      "D": {
        "why": "This makes a tenfold error in the speed squared or the denominator.",
        "counter": "v² = 100 and rg = 400, so their ratio is 1/4."
      }
    },
    "rule": "At a banked curve's no-friction design speed, tanθ = v²/(rg)."
  },
  "phy-b6-p04-09": {
    "trapPerOption": {
      "B": {
        "why": "This gives v²/r = 2.5 m·s⁻², too little inward acceleration for gravity alone at the critical point.",
        "counter": "At the minimum, g = v²/r, so v = √(10 × 2.5) = 5."
      },
      "C": {
        "why": "This uses gr = 25 as the speed rather than taking its square root.",
        "counter": "The speed squared is 25 m²·s⁻², so speed is 5 m·s⁻¹."
      },
      "D": {
        "why": "Even instantaneously at the top, circular motion requires inward centripetal acceleration.",
        "counter": "If v = 0 with no support path, the bucket and water cannot continue around the circle."
      }
    },
    "rule": "At the top of a vertical circle, just-maintained contact means N = 0 and v = √(gr)."
  },
  "phy-b6-p04-10": {
    "trapPerOption": {
      "A": {
        "why": "This confuses angular frequency with period: ω = 1/√10, whereas T = 2π/ω.",
        "counter": "T = 2π√(r/g) = 2π√10 s."
      },
      "B": {
        "why": "This omits the square root relationship between centripetal acceleration and period.",
        "counter": "Using a = 4π²r/T² gives T² = 4π²(100)/10 = 40π²."
      },
      "D": {
        "why": "This simply divides radius by g and attaches seconds, without solving the circular-motion equation.",
        "counter": "r/g has units s²; its square root enters the period formula."
      }
    },
    "rule": "For artificial gravity at a rotating rim, g = 4π²r/T², so T = 2π√(r/g)."
  },
  "phy-b6-p04-11": {
    "trapPerOption": {
      "A": {
        "why": "A polar orbit sweeps over changing longitudes and cannot stay above one equatorial point.",
        "counter": "The orbital plane must coincide with the equator and rotate with Earth."
      },
      "C": {
        "why": "Angular speed and period depend on orbital radius through gravity; altitude cannot be arbitrary.",
        "counter": "A geostationary orbit requires the specific radius giving a sidereal-day period."
      },
      "D": {
        "why": "Opposite-direction motion and varying elliptical speed destroy fixed longitude.",
        "counter": "It must orbit prograde (west to east), circularly, with Earth's angular speed."
      }
    },
    "rule": "Geostationary means circular, equatorial, prograde and synchronous with Earth's spin."
  },
  "phy-b6-p04-12": {
    "trapPerOption": {
      "A": {
        "why": "This multiplies distance by radius instead of dividing by it.",
        "counter": "No slip requires s = rθ, so θ = s/r = 12/0.30."
      },
      "B": {
        "why": "Forty is the angle in radians, not the number of complete revolutions.",
        "counter": "Revolutions = θ/(2π) = 40/(2π) = 20/π rev."
      },
      "C": {
        "why": "This uses diameter as though θ = s/(2r) and makes a factor-of-two error.",
        "counter": "One revolution advances one circumference 2πr, so the angle is s/r."
      }
    },
    "rule": "Rolling without slipping links translation and rotation by s = rθ and v = rω."
  },
  "phy-b6-p11-01": {
    "trapPerOption": {
      "A": {
        "why": "This reverses Lenz's law for self-induction.",
        "counter": "The back-emf opposes the change producing it, so it acts against the rising current."
      },
      "C": {
        "why": "This multiplies inductance by the final-current change without dividing by elapsed time.",
        "counter": "ε = L ΔI/Δt = 0.40 × 6.0/0.15 = 16 V."
      },
      "D": {
        "why": "This calculates ΔI/Δt = 40 A·s⁻¹ but forgets L and gets the polarity wrong.",
        "counter": "Rate of current change has units A/s; multiply by L to obtain volts and oppose the rise."
      }
    },
    "rule": "Self-induced emf has magnitude L|dI/dt| and polarity opposing the current change."
  },
  "phy-b6-p11-02": {
    "trapPerOption": {
      "A": {
        "why": "Self-induction opposes a decrease in current, which means driving current in the same—not reversed—direction.",
        "counter": "Lenz’s law responds to the change ΔI; when current falls, the induced emf tries to sustain it."
      },
      "B": {
        "why": "A disconnected ideal supply cannot keep powering an isolated closed inductor–lamp path indefinitely.",
        "counter": "The brief lamp energy comes from the previously established magnetic field, not an intact supply."
      },
      "C": {
        "why": "An inductor stores a finite energy ½LI²; it is not a perpetual energy source.",
        "counter": "As that finite field energy dissipates in the lamp, current and brightness decay to zero."
      }
    },
    "rule": "When inductor current decreases, induced emf tries to sustain its direction using finite stored field energy."
  },
  "phy-b6-p11-03": {
    "trapPerOption": {
      "B": {
        "why": "This adds supply and back-emf even though back-emf opposes the supply voltage.",
        "counter": "Running current is (V − Eback)/R = (24 − 18)/2.0 = 3.0 A."
      },
      "C": {
        "why": "This uses back-emf alone for running current and wrongly assumes no current before rotation.",
        "counter": "At start Eback = 0, so full supply drives I₀ = V/R = 12 A."
      },
      "D": {
        "why": "This assumes back-emf already has its running value before the armature begins turning.",
        "counter": "Back-emf grows with speed, so start-up current is much larger without a starter."
      }
    },
    "rule": "Motor current follows I = (V − Eback)/R; back-emf is zero at rest."
  },
  "phy-b6-p11-04": {
    "trapPerOption": {
      "A": {
        "why": "108 W is the useful output power, not the power lost inside the transformer.",
        "counter": "Loss = Pin − Pout = 120 − 108 = 12 W."
      },
      "B": {
        "why": "The loss fraction is 10%, not the efficiency.",
        "counter": "Efficiency = Pout/Pin × 100 = 108/120 × 100 = 90%."
      },
      "D": {
        "why": "Voltage step-up does not create energy or permit efficiency above 100%.",
        "counter": "Secondary current is small enough that Pout = 108 W remains below Pin = 120 W."
      }
    },
    "rule": "For a real transformer, compare AC input and output powers; losses equal Pin − Pout."
  },
  "phy-b6-p11-05": {
    "trapPerOption": {
      "A": {
        "why": "Induced emf depends on signed flux change, not merely a change in magnitude.",
        "counter": "Reversal from +3 to −3 mWb gives ΔΦ = −6.0 mWb, not zero."
      },
      "B": {
        "why": "This uses only 3.0 mWb as the change and assigns the wrong Lenz-law sense.",
        "counter": "Use ΔΦ = Φf − Φi = −6.0 mWb and ε = −NΔΦ/Δt."
      },
      "D": {
        "why": "This omits dividing the flux-linkage change by 0.020 s correctly by a factor of two.",
        "counter": "N|ΔΦ|/Δt = 100 × 0.006/0.020 = 30 V."
      }
    },
    "rule": "Flux reversal doubles the signed change compared with merely reducing flux to zero."
  },
  "phy-b6-p11-06": {
    "trapPerOption": {
      "B": {
        "why": "This remembers f ∝ ω but overlooks the ω factor in ε₀ = NBAω.",
        "counter": "Faster rotation increases both cycle rate and rate of flux change."
      },
      "C": {
        "why": "A coil rotating twice as fast completes twice as many cycles per second.",
        "counter": "For the same coil, f = ω/(2π), so frequency must double too."
      },
      "D": {
        "why": "Both quantities are directly proportional to angular speed, not to its square.",
        "counter": "Doubling ω multiplies f and ε₀ = NBAω by two, not four."
      }
    },
    "rule": "At fixed N, B and A, generator frequency and peak emf are each proportional to ω."
  },
  "phy-b6-p11-07": {
    "trapPerOption": {
      "A": {
        "why": "These magnitudes are right but both nonzero signs violate the explicitly stated convention ε = −N dΦ/dt.",
        "counter": "Positive dΦ/dt gives ε = −10 V; negative dΦ/dt gives ε = +20 V."
      },
      "B": {
        "why": "This invents an emf while flux is constant and uses the wrong first-interval magnitude.",
        "counter": "Constant flux has dΦ/dt = 0; the faster final fall gives twice the initial emf magnitude."
      },
      "C": {
        "why": "This forgets to multiply flux change per turn by the coil's 50 turns.",
        "counter": "Faraday's law uses flux linkage NΦ, so the emfs are 50 times larger."
      }
    },
    "rule": "Induced emf follows −N dΦ/dt: zero for constant flux and reversed sign when dΦ/dt reverses."
  },
  "phy-b6-p11-08": {
    "trapPerOption": {
      "A": {
        "why": "Repelling a receding magnet would aid its withdrawal rather than oppose the change.",
        "counter": "The loop attracts the retreating N pole by presenting an induced S pole."
      },
      "C": {
        "why": "A south pole does not repel a north pole, and anticlockwise current viewed from this side makes a north face.",
        "counter": "Clockwise current viewed from the magnet produces the required south-facing near side."
      },
      "D": {
        "why": "Induction depends on changing flux, whether caused by approach or withdrawal.",
        "counter": "Withdrawal decreases flux and induces a current that tries to maintain it."
      }
    },
    "rule": "Approach is opposed by repulsion; withdrawal is opposed by attraction."
  },
  "phy-b6-p11-09": {
    "trapPerOption": {
      "B": {
        "why": "Both directions are reversed and would allow the field to accelerate the rod without external work.",
        "counter": "v × B pushes positive charge upward, while the induced magnetic drag opposes rightward motion."
      },
      "C": {
        "why": "The charge-force direction is right, but a rightward magnetic force would aid rather than oppose motion.",
        "counter": "With upward current and B into the page, IL × B points left."
      },
      "D": {
        "why": "The drag direction is correct, but the charge-separation direction is not.",
        "counter": "Right-hand rule for v × B: right crossed into page gives upward force on positive charges."
      }
    },
    "rule": "Use qv × B for charge separation and IL × B for drag; magnetic force opposes rod motion."
  },
  "phy-b6-p11-10": {
    "trapPerOption": {
      "A": {
        "why": "Charges in opposite sides may separate, but their motional emfs cancel around the closed loop when flux is constant.",
        "counter": "Faraday's law for the loop gives ε = −dΦ/dt = 0."
      },
      "B": {
        "why": "Changing position inside an already uniform field does not change Φ = BA cosθ.",
        "counter": "Net emf requires changing flux, not merely displacement."
      },
      "D": {
        "why": "Translation direction does not matter so long as B, A and orientation stay fixed and uniform.",
        "counter": "A uniform-field translation at any constant velocity preserves total flux."
      }
    },
    "rule": "Motion alone does not guarantee net induced emf; a closed loop needs changing magnetic flux."
  },
  "phy-b6-p11-11": {
    "trapPerOption": {
      "A": {
        "why": "This divides current by flux linkage, which is the reciprocal of L.",
        "counter": "From NΦ = LI, L = NΦ/I = 0.60/3.0 = 0.20 H."
      },
      "C": {
        "why": "This multiplies flux linkage by current instead of dividing by current.",
        "counter": "One henry is one weber-turn per ampere, so divide Wb-turn by A."
      },
      "D": {
        "why": "The numerical value is right but the unit is magnetic flux, not inductance.",
        "counter": "Self-inductance is measured in henries (H)."
      }
    },
    "rule": "Self-inductance is flux linkage per unit current, L = NΦ/I."
  },
  "phy-b6-p11-12": {
    "trapPerOption": {
      "A": {
        "why": "A transformer needs strong alternating core flux, and hard steel retains magnetisation with a broad hysteresis loop.",
        "counter": "Laminations preserve flux along the sheets while interrupting large eddy-current loops."
      },
      "B": {
        "why": "This reverses both loss-reduction mechanisms.",
        "counter": "Insulated sheets increase resistance to eddy loops; soft iron's narrow hysteresis loop lowers magnetic loss."
      },
      "C": {
        "why": "Mechanical mass is not the electromagnetic purpose of lamination or material choice.",
        "counter": "Their primary purpose is reducing core heating and improving efficiency."
      }
    },
    "rule": "Laminate against eddy-current loss; choose soft magnetic material against hysteresis loss."
  },
  "bfap-b6-monera-01": {
    "trapPerOption": {
      "A": {
        "why": "Typical Gram-positive bacteria have substantial peptidoglycan walls, and chitin characterises fungal rather than bacterial walls.",
        "counter": "Purple retention reflects thick peptidoglycan trapping the primary dye complex after decolourisation."
      },
      "C": {
        "why": "This reverses both the colour outcome and the membrane organisation of Gram-negative cells.",
        "counter": "Gram-negative cells lose crystal violet during alcohol washing and take up pink safranin."
      },
      "D": {
        "why": "DNA content is not what the Gram stain differentially measures.",
        "counter": "The decisive difference is cell-envelope permeability and peptidoglycan thickness."
      }
    },
    "rule": "Gram-positive = thick peptidoglycan/purple; typical Gram-negative = thin wall + outer membrane/pink."
  },
  "bfap-b6-monera-02": {
    "trapPerOption": {
      "A": {
        "why": "Transpeptidases build wall cross-links; they are not DNA-replication enzymes.",
        "counter": "β-lactams target penicillin-binding proteins involved in peptidoglycan synthesis."
      },
      "B": {
        "why": "Bacterial walls contain peptidoglycan rather than chitin.",
        "counter": "The drug prevents cross-linking of bacterial peptide side chains."
      },
      "C": {
        "why": "β-lactam action is on cell-wall enzymes, not selective destruction of eukaryotic ribosomes.",
        "counter": "Growing bacteria lyse because their mechanically weakened wall cannot withstand turgor."
      }
    },
    "rule": "β-lactams block peptidoglycan cross-linking; actively growing cells are especially vulnerable to lysis."
  },
  "bfap-b6-monera-03": {
    "trapPerOption": {
      "B": {
        "why": "Bacteria have 70S, not 80S, cytoplasmic ribosomes, and penicillin targets wall synthesis.",
        "counter": "70S comprises 50S + 30S subunits; the stated 30S decoding target points to tetracycline-class action."
      },
      "C": {
        "why": "Erythromycin acts mainly on the 50S ribosomal subunit, and the nucleoid is not a ribosomal subunit.",
        "counter": "30S binding alters translation at the ribosome rather than unwinding chromosomal DNA."
      },
      "D": {
        "why": "Mitochondrial ribosomes are not cytosolic 80S ribosomes, and amphotericin targets ergosterol in fungal membranes.",
        "counter": "The selective antibacterial mechanism stated is binding to bacterial 30S ribosomes."
      }
    },
    "rule": "Bacterial 70S = 50S + 30S; tetracyclines target 30S and macrolides such as erythromycin target 50S."
  },
  "bfap-b6-monera-04": {
    "trapPerOption": {
      "A": {
        "why": "Bacteria lack a membrane-bound nucleus and mitotic spindle, and binary fission does not require meiotic crossing over.",
        "counter": "The circular chromosome replicates and segregates as the cell elongates before septation."
      },
      "B": {
        "why": "This combines yeast budding, sporulation and sexual fusion, none of which describes ordinary binary fission.",
        "counter": "Binary fission is asexual division of one cell into two without gamete fusion."
      },
      "D": {
        "why": "Conjugation transfers genetic material between cells but is not the cell-division mechanism itself.",
        "counter": "Population growth occurs by chromosome replication followed by septum formation."
      }
    },
    "rule": "Binary fission = DNA replication, elongation/segregation and septation—not mitosis or conjugation."
  },
  "bfap-b6-monera-05": {
    "trapPerOption": {
      "A": {
        "why": "Conjugative transfer normally retains one plasmid strand and restores double-stranded copies in both cells.",
        "counter": "Rolling-circle replication leaves the donor with an F plasmid as the recipient gains one."
      },
      "B": {
        "why": "The stem explicitly says the plasmid does not integrate.",
        "counter": "Autonomous F-plasmid transfer makes an F⁺ transconjugant; Hfr requires chromosomal integration."
      },
      "D": {
        "why": "Ordinary F⁺ × F⁻ conjugation transfers the plasmid efficiently, not the entire donor chromosome.",
        "counter": "Extensive chromosomal transfer is characteristic of Hfr conjugation."
      }
    },
    "rule": "Complete F-plasmid transfer converts F⁻ to F⁺ while the donor retains a restored plasmid copy."
  },
  "bfap-b6-monera-06": {
    "trapPerOption": {
      "B": {
        "why": "Endospores are neither gametes nor multiplication cysts, and boiling does not cause them to multiply.",
        "counter": "Sporulation preserves one genome-containing cell in a dormant, resistant state."
      },
      "C": {
        "why": "Mature endospores are metabolically dormant and do not grow or divide independently.",
        "counter": "Metabolic activity resumes during germination under favourable conditions."
      },
      "D": {
        "why": "The multilayer spore coat is bacterial protein, not a viral capsid.",
        "counter": "Endospore resistance involves dehydrated core, dipicolinic acid–Ca complex, SASPs and protective coats."
      }
    },
    "rule": "Endospore = one cell's dormant survival form, not a reproductive spore."
  },
  "bfap-b6-monera-07": {
    "trapPerOption": {
      "A": {
        "why": "Staphylococci are spherical cells in irregular grape-like clusters from division in multiple planes.",
        "counter": "A chain of cocci is the defining arrangement of Streptococcus."
      },
      "B": {
        "why": "Streptobacilli are chains of rod-shaped cells, whereas the observed cells are spherical.",
        "counter": "Coccus denotes spherical shape; bacillus denotes rod shape."
      },
      "C": {
        "why": "Vibrios are comma-shaped curved rods rather than chains of spherical cocci.",
        "counter": "Shape and multicellular arrangement together identify streptococci."
      }
    },
    "rule": "Coccus describes shape; strepto- means chains and staphylo- means clusters."
  },
  "bfap-b6-monera-08": {
    "trapPerOption": {
      "A": {
        "why": "The bacterium is non-motile, and the nucleoid stores DNA rather than shielding the surface from phagocytes.",
        "counter": "Short adhesive fimbriae bind surfaces, while an external capsule hinders engulfment."
      },
      "C": {
        "why": "A sex pilus mediates conjugation, and an exposed wall does not explain the slippery protective layer.",
        "counter": "Fimbriae and capsule match the two stated pathogenic functions."
      },
      "D": {
        "why": "A capsule does not propel the cell, and flagella are primarily locomotory organelles.",
        "counter": "Adherence is mediated by fimbriae and antiphagocytic shielding by the capsule."
      }
    },
    "rule": "Fimbriae attach, sex pili conjugate, flagella propel and capsules protect."
  },
  "bfap-b6-monera-09": {
    "trapPerOption": {
      "B": {
        "why": "Growth exclusively away from oxygen contradicts an oxygen requirement.",
        "counter": "Obligate anaerobes are inhibited or killed by oxygen and its reactive derivatives."
      },
      "C": {
        "why": "Facultative anaerobes tolerate oxygen and usually grow throughout with heavier aerobic surface growth.",
        "counter": "Strict deep-only growth plus ROS sensitivity indicates an obligate anaerobe."
      },
      "D": {
        "why": "Microaerophiles need low oxygen, not oxygen-free deep-only conditions, and SOD forms peroxide rather than directly removing all O₂.",
        "counter": "Catalase then decomposes H₂O₂; deficiency in these defences leaves anaerobes vulnerable."
      }
    },
    "rule": "Deep-only thioglycollate growth plus oxygen sensitivity identifies an obligate anaerobe."
  },
  "bfap-b6-monera-10": {
    "trapPerOption": {
      "A": {
        "why": "A newly inoculated culture adapts before exponential growth, and a plateau is stationary rather than necessarily rapid death.",
        "counter": "Adaptation precedes regular doubling, which precedes nutrient-limited equilibrium."
      },
      "B": {
        "why": "This reverses the normal closed-culture sequence and omits initial physiological adjustment.",
        "counter": "A fresh inoculum normally passes through lag, log, stationary and eventually decline/death."
      },
      "D": {
        "why": "Stationary growth does not normally precede exponential growth in a closed batch after inoculation.",
        "counter": "Regular doubling is the log phase and occurs before the stationary plateau."
      }
    },
    "rule": "Closed bacterial batch culture: lag (adapt) → log (double) → stationary (plateau) → decline."
  },
  "bfap-b6-monera-11": {
    "trapPerOption": {
      "A": {
        "why": "Pasteurisation is not sterilisation, and autoclaving is specifically effective against resistant endospores when properly run.",
        "counter": "Pressurised moist heat reaches microbial-protein-denaturing temperatures above normal boiling."
      },
      "C": {
        "why": "Thermal death depends on temperature, exposure time, moisture and microbial resistance.",
        "counter": "Endospores survive ordinary pasteurisation and many boiling treatments."
      },
      "D": {
        "why": "Autoclaving is pressurised steam heat, not freezing, and ordinary milk pasteurisation is heat treatment.",
        "counter": "Moist heat under pressure and controlled time–temperature milk heating are distinct physical methods."
      }
    },
    "rule": "Pasteurisation reduces microbial risk; validated autoclaving sterilises, including against endospores."
  },
  "bfap-b6-monera-12": {
    "trapPerOption": {
      "A": {
        "why": "Cyanobacteria lack chloroplasts, and oxygen inactivates rather than activates nitrogenase.",
        "counter": "Heterocysts lack oxygen-evolving photosystem II activity and maintain micro-oxic conditions."
      },
      "B": {
        "why": "This reverses the metabolic division of labour in the filament.",
        "counter": "Vegetative cells perform oxygenic photosynthesis and supply fixed carbon to heterocysts."
      },
      "C": {
        "why": "All cyanobacteria are prokaryotic and lack membrane-bound nuclei.",
        "counter": "The crucial specialisation is biochemical oxygen protection, not eukaryotic compartmentation."
      }
    },
    "rule": "Heterocysts separate O₂-sensitive nitrogen fixation from O₂-producing photosynthesis."
  },
  "bfap-b6-animal-01": {
    "trapPerOption": {
      "A": {
        "why": "Stinging cnidocytes are characteristic of cnidarians, not sponges.",
        "counter": "Sponges use flagellated collar cells for filtration."
      },
      "C": {
        "why": "Flame cells are excretory/osmoregulatory structures in flatworms and some other groups, and sponges lack blood vessels.",
        "counter": "Water flow in sponges is generated by choanocyte flagella."
      },
      "D": {
        "why": "Parapodia are paired locomotory/respiratory appendages of polychaete annelids.",
        "counter": "Choanocytes line sponge chambers and perform filter feeding."
      }
    },
    "rule": "Sponge filtration depends on choanocytes; spicules/spongin support and archaeocytes transport/digest."
  },
  "bfap-b6-animal-02": {
    "trapPerOption": {
      "A": {
        "why": "Sponges do not possess nematocyst-armed cnidocytes or a true nerve net of the Hydra type.",
        "counter": "Nematocysts on cnidocytes are diagnostic of Cnidaria."
      },
      "B": {
        "why": "Flatworms lack cnidocytes and have an incomplete gut when present, not the cnidarian body plan.",
        "counter": "Hydra has radial symmetry, two germ layers and one gastrovascular opening."
      },
      "C": {
        "why": "Nematodes are unsegmented roundworms with a complete digestive tract and no notochord or stinging cells.",
        "counter": "The trigger-discharged capsule is a nematocyst, identifying a cnidarian."
      }
    },
    "rule": "Cnidocytes with nematocysts + radial diploblastic body = Cnidaria."
  },
  "bfap-b6-animal-03": {
    "trapPerOption": {
      "B": {
        "why": "A radula is a molluscan feeding structure and is absent from tapeworms.",
        "counter": "Tapeworms absorb nutrients directly through their outer tegument."
      },
      "C": {
        "why": "Tapeworms are heterotrophic endoparasites without chloroplasts.",
        "counter": "Proglottids are primarily reproductive units and the body surface absorbs host-digested food."
      },
      "D": {
        "why": "Choanocyte filtration belongs to aquatic sponges, not an intestinal cestode.",
        "counter": "Loss of a gut is compatible with life surrounded by already digested nutrients."
      }
    },
    "rule": "Cestodes lack a gut because their tegument absorbs pre-digested nutrients."
  },
  "bfap-b6-animal-04": {
    "trapPerOption": {
      "A": {
        "why": "That describes a planarian-type flatworm, not Ascaris's fluid cavity and two-ended gut.",
        "counter": "Ascaris has a pseudocoelom between body wall and gut plus mouth and anus."
      },
      "B": {
        "why": "Annelids have a mesoderm-lined coelom and repeated body segments.",
        "counter": "Ascaris is unsegmented and its pseudocoelom is not a true coelom."
      },
      "D": {
        "why": "Ascaris is triploblastic and bilaterally symmetrical, with three body-plan layers.",
        "counter": "The cuticle, pseudocoelom and complete gut identify a nematode."
      }
    },
    "rule": "Nematode = unsegmented roundworm, molted cuticle, pseudocoelom and complete gut."
  },
  "bfap-b6-animal-05": {
    "trapPerOption": {
      "A": {
        "why": "Earthworm-like oligochaetes have few chaetae, no prominent parapodia and are segmented.",
        "counter": "Many chaetae on conspicuous parapodia identify polychaetes."
      },
      "B": {
        "why": "Leeches lack parapodia and jointed legs/exoskeletons belong to arthropods.",
        "counter": "Annelid parapodia are unjointed fleshy outgrowths of segmented coelomates."
      },
      "D": {
        "why": "A mantle, shell and radula are molluscan features rather than repeated lateral paddles.",
        "counter": "The paired segmental appendages with many bristles are polychaete parapodia."
      }
    },
    "rule": "Polychaeta = many chaetae on parapodia; Oligochaeta = few chaetae; Hirudinea = leeches."
  },
  "bfap-b6-animal-06": {
    "trapPerOption": {
      "B": {
        "why": "Snails and slugs are gastropods, usually with open circulation and no octopod arm crown.",
        "counter": "Arms/tentacles, reduced shell and closed circulation characterise cephalopods."
      },
      "C": {
        "why": "Clams and mussels have reduced heads, no radula, two shells and open circulation.",
        "counter": "The octopus's active predatory nervous and circulatory traits are cephalopod traits."
      },
      "D": {
        "why": "Chitons possess eight overlapping shell plates, not eight muscular arms.",
        "counter": "Octopus belongs to cephalopods, whose foot is modified into arms and a siphon."
      }
    },
    "rule": "Most molluscs have open circulation; active cephalopods such as octopus and squid have closed circulation."
  },
  "bfap-b6-animal-07": {
    "trapPerOption": {
      "A": {
        "why": "Insects have an open haemocoelic circulation, and a rigid exoskeleton requires moulting.",
        "counter": "Air-filled tracheoles deliver gases close to tissues while ecdysis permits growth."
      },
      "B": {
        "why": "Book lungs occur in many arachnids, gills in many aquatic arthropods, and shell rings describe some molluscs.",
        "counter": "Grasshoppers breathe through spiracles and a tracheal system."
      },
      "C": {
        "why": "Cutaneous respiration alone is important in many amphibians/annelids, and insects lack a notochord.",
        "counter": "Spiracles open into internal tracheal tubes, not a vertebrate respiratory surface."
      }
    },
    "rule": "Insects use tracheae/tracheoles; arthropods grow by moulting their exoskeleton."
  },
  "bfap-b6-animal-08": {
    "trapPerOption": {
      "A": {
        "why": "Tracheae are terrestrial arthropod air tubes, not echinoderm hydraulic organs.",
        "counter": "Seawater enters through the madreporite and circulates in canals to ampullae."
      },
      "C": {
        "why": "Echinoderms lack the annelid-style nephridial blood-pumping system and jointed legs described.",
        "counter": "Tube feet are hollow hydraulic podia linked to radial canals."
      },
      "D": {
        "why": "Choanocyte canals belong to sponges and do not operate extensible tube feet.",
        "counter": "The madreporite–stone canal–ring canal–radial canal pathway is echinoderm-specific."
      }
    },
    "rule": "Water vascular canals + ampullae operate echinoderm tube feet."
  },
  "bfap-b6-animal-09": {
    "trapPerOption": {
      "B": {
        "why": "Possession of chordate features at some life stage, not necessarily adulthood, defines chordates.",
        "counter": "Tunicate larvae and adult lancelets show chordate organisation."
      },
      "C": {
        "why": "Neither is a vertebrate, and chordate nerve cords are dorsal and hollow.",
        "counter": "Sea squirts undergo retrograde metamorphosis into sessile adults without a vertebral column."
      },
      "D": {
        "why": "Lancelets are cephalochordates, not vertebrate fish, and tunicates are urochordates without a molluscan body plan.",
        "counter": "Both belong to chordate subphyla outside Vertebrata."
      }
    },
    "rule": "Chordate characters may occur only during one life stage; adult tunicates lose the larval notochord."
  },
  "bfap-b6-animal-10": {
    "trapPerOption": {
      "A": {
        "why": "Sharks lack the swim bladder typical of many bony fishes.",
        "counter": "Low-density liver oils reduce density, while swimming and tail/body form contribute lift."
      },
      "B": {
        "why": "Sharks have a two-chambered heart, and heart chambers do not store buoyancy gas.",
        "counter": "Their buoyancy adaptations involve squalene-rich liver oil and hydrodynamic lift."
      },
      "D": {
        "why": "Sharks have cartilage rather than bones, pneumatic or otherwise.",
        "counter": "Cartilage and oily liver lower density without avian-style bones."
      }
    },
    "rule": "Sharks use cartilage, oily liver and hydrodynamic lift—not a swim bladder—for buoyancy."
  },
  "bfap-b6-animal-11": {
    "trapPerOption": {
      "A": {
        "why": "Amphibian jelly coats lose water readily on land and do not provide the amniote membrane system.",
        "counter": "The amnion encloses fluid, while chorion/allantois support exchange and waste handling."
      },
      "C": {
        "why": "Lateral lines detect water movement in aquatic vertebrates and do not protect a terrestrial egg.",
        "counter": "Terrestrial development depends on the amniotic sac and associated membranes."
      },
      "D": {
        "why": "Reptiles and birds show direct development rather than an amphibian tadpole stage.",
        "counter": "The shelled amniotic egg supplies a private aquatic microenvironment without a larval aquatic stage."
      }
    },
    "rule": "Amniotic membranes reproduce the protective functions of water within a terrestrial egg."
  },
  "bfap-b6-animal-12": {
    "trapPerOption": {
      "A": {
        "why": "Marsupials give birth to very immature live young that commonly continue development in a pouch.",
        "counter": "Egg laying with mammary glands identifies a monotreme."
      },
      "B": {
        "why": "Eutherians give live birth after nourishment through a chorioallantoic placenta.",
        "counter": "Platypus and echidnas are the living monotreme lineages."
      },
      "C": {
        "why": "Mammary secretion is a defining mammalian feature, not an exclusion criterion.",
        "counter": "Monotremes combine ancestral egg laying with mammalian milk and hair."
      }
    },
    "rule": "Monotremes lay eggs and lactate; marsupials and placentals give live birth."
  },
  "bfap-b6-geom-01": {
    "trapPerOption": {
      "A": {
        "why": "24° is each exterior angle, 360°/15, not an interior angle.",
        "counter": "Interior and exterior angles at a vertex sum to 180°: 180° − 24° = 156°."
      },
      "C": {
        "why": "This corresponds to a regular 12-gon, not a regular 15-gon.",
        "counter": "Use (15 − 2) × 180°/15 = 13 × 12° = 156°."
      },
      "D": {
        "why": "This incorrectly uses a 20-sided polygon's exterior angle of 18°.",
        "counter": "For 15 sides the exterior angle is 24°, so the interior angle is 156°."
      }
    },
    "rule": "Regular n-gon interior angle = (n − 2)180°/n = 180° − 360°/n."
  },
  "bfap-b6-geom-02": {
    "trapPerOption": {
      "A": {
        "why": "This reflects P in the y-axis (x = 0) before translating rather than in x = 1.",
        "counter": "P is 4 units left of x = 1, so its reflection is 4 units right: x = 5, then 5 + 2 = 7."
      },
      "B": {
        "why": "This adds 5 to the y-coordinate instead of applying a translation of −5.",
        "counter": "Reflection in a vertical line preserves y = 4; translation gives y = 4 − 5 = −1."
      },
      "C": {
        "why": "This leaves the x-coordinate unchanged even though neither transformation preserves x.",
        "counter": "First x′ = 2(1) − (−3) = 5; then x″ = 5 + 2 = 7."
      }
    },
    "rule": "Reflect in x = a using x′ = 2a − x; apply a translation only after finding the image."
  },
  "bfap-b6-geom-03": {
    "trapPerOption": {
      "B": {
        "why": "A positive scale factor was used for the coordinates and area was multiplied by length scale rather than its square.",
        "counter": "A negative factor reverses both coordinates; area scales by |k|² = 4."
      },
      "C": {
        "why": "The image coordinates are right, but linear scale factor was applied directly to area.",
        "counter": "Every length doubles, so area becomes 2² × 7 = 28 cm²."
      },
      "D": {
        "why": "This divides the coordinates by 2 instead of multiplying by −2.",
        "counter": "An enlargement about the origin maps (x, y) to (kx, ky) = (−2x, −2y)."
      }
    },
    "rule": "For centre-origin enlargement k, multiply coordinates by k and area by k²."
  },
  "bfap-b6-geom-04": {
    "trapPerOption": {
      "A": {
        "why": "This takes half of the correct area or treats one length-width sum as the area.",
        "counter": "With x = 4, length = 14 cm and width = 8 cm, so area = 14 × 8 = 112."
      },
      "B": {
        "why": "This solves the perimeter equation with a coefficient error and obtains inconsistent side lengths.",
        "counter": "2[(3x + 2) + (x + 4)] = 44 simplifies to 8x + 12 = 44, so x = 4."
      },
      "D": {
        "why": "This confuses perimeter with area and omits finding the two dimensions.",
        "counter": "Perimeter is 44 cm; the requested product of length and width is 112 cm²."
      }
    },
    "rule": "Solve perimeter = 2(L + W) first, then multiply the recovered dimensions for area."
  },
  "bfap-b6-geom-05": {
    "trapPerOption": {
      "A": {
        "why": "44° is the solved value of x, not the angle represented by 2x + 10.",
        "counter": "Substitute x = 44 into the requested angle: 2(44) + 10 = 98°."
      },
      "B": {
        "why": "146° is the exterior angle 3x + 14, whereas the question asks for an interior opposite angle.",
        "counter": "The exterior angle equals 48° + 98° = 146°."
      },
      "D": {
        "why": "This subtracts 48° from 180° and then makes an unrelated halving error.",
        "counter": "Use the exterior-angle theorem before applying the triangle sum."
      }
    },
    "rule": "Exterior angle = sum of the two non-adjacent interior angles; check which quantity is requested."
  },
  "bfap-b6-geom-06": {
    "trapPerOption": {
      "B": {
        "why": "This is only the curved arc length and omits the two straight radii bounding the sector.",
        "counter": "Sector perimeter includes arc 2π plus two radii of 6 cm each."
      },
      "C": {
        "why": "6π cm² is the sector's area, not its boundary length, and it also drops the radii.",
        "counter": "Area = (60/360)π(6²) = 6π cm²; perimeter is a different quantity."
      },
      "D": {
        "why": "This adds only one radius to the arc.",
        "counter": "A circular sector has two radial edges, contributing 2r = 12 cm."
      }
    },
    "rule": "Sector perimeter = arc length + 2r; sector area = (θ/360)πr²."
  },
  "bfap-b6-geom-07": {
    "trapPerOption": {
      "A": {
        "why": "This multiplies the cylinder height by 1/3 instead of compensating for the cone's one-third factor.",
        "counter": "⅓πr²hcone = πr²(4), so hcone = 3 × 4 = 12 cm."
      },
      "B": {
        "why": "Equal heights give the cone only one-third of the cylinder's volume.",
        "counter": "For equal volumes on equal bases, the cone must be three times as tall."
      },
      "C": {
        "why": "This squares the height rather than using the volume ratio of three.",
        "counter": "Base areas cancel, leaving hcone/3 = 4."
      }
    },
    "rule": "For equal base and volume, a cone needs three times a cylinder's height."
  },
  "bfap-b6-geom-08": {
    "trapPerOption": {
      "A": {
        "why": "This uses Δx/Δy = 6/8 = 3/4 as the slope instead of Δy/Δx.",
        "counter": "Slope m = (7 + 1)/(8 − 2) = 8/6 = 4/3."
      },
      "C": {
        "why": "The slope matches, but the intercept sign does not pass through either stated point.",
        "counter": "At A(2, −1), 4(2) − 3(−1) − 11 = 8 + 3 − 11 = 0."
      },
      "D": {
        "why": "This inverts the gradient and uses an incorrect constant.",
        "counter": "From y + 1 = (4/3)(x − 2), clearing fractions gives 3y + 3 = 4x − 8."
      }
    },
    "rule": "Compute m = Δy/Δx, use point-slope form and verify both points."
  },
  "bfap-b6-work-01": {
    "trapPerOption": {
      "A": {
        "why": "This counts only B's solo finishing time and omits the initial 5 days of collaboration.",
        "counter": "Half remains after 5 days; B needs 15 more days, so total = 5 + 15 = 20."
      },
      "B": {
        "why": "This is the time A and B would need if both worked together until completion.",
        "counter": "A leaves when only half the project is done, so the remaining work takes longer."
      },
      "D": {
        "why": "This treats the unfinished work as a full project for B and then adds 5 days.",
        "counter": "Together they complete 5(1/15 + 1/30) = 1/2 before A leaves."
      }
    },
    "rule": "Track completed fraction at each staffing change; include every elapsed stage in total time."
  },
  "bfap-b6-work-02": {
    "trapPerOption": {
      "B": {
        "why": "Equal shares ignore their different work rates during the same time.",
        "counter": "Equal time means work completed is in the efficiency ratio 2:1, not 1:1."
      },
      "C": {
        "why": "Rs 6,000 is B's one-third share, not A's share.",
        "counter": "A completes two of the three total work-shares: (2/3) × 18,000."
      },
      "D": {
        "why": "This gives A five-sixths of the pay, which does not follow from a 2:1 rate ratio.",
        "counter": "A's fraction is 2/(2 + 1) = 2/3."
      }
    },
    "rule": "For equal working time, wages proportional to work follow the efficiency ratio."
  },
  "bfap-b6-work-03": {
    "trapPerOption": {
      "A": {
        "why": "12 − 8 = 4 is a time difference, not the reciprocal difference in rates.",
        "counter": "Rates must be subtracted: leak rate = 1/8 − 1/12 = 1/24 tank/hour."
      },
      "B": {
        "why": "Adding the two filling times has no rate-equation basis.",
        "counter": "The net filling rate is 1/12, which equals inlet rate minus leak rate."
      },
      "C": {
        "why": "This makes a factor-of-two error when simplifying 1/8 − 1/12.",
        "counter": "(3 − 2)/24 = 1/24, so a full tank drains in 24 hours."
      }
    },
    "rule": "For an inlet and leak, net rate = inlet rate − leak rate; subtract fractions, not times."
  },
  "bfap-b6-work-04": {
    "trapPerOption": {
      "A": {
        "why": "This is the time A and B alone would take from empty and ignores the slower first stage and remaining fraction.",
        "counter": "After 2 hours only 4/15 is full, leaving 11/15 for A and B."
      },
      "C": {
        "why": "This is only the second-stage time after C closes, not total elapsed time.",
        "counter": "Add the initial 2 hours to 4.4 hours to get 6.4 hours."
      },
      "D": {
        "why": "This treats the drain as operating for the entire fill and rounds away the valve schedule.",
        "counter": "C runs for only 2 hours; afterwards the net rate rises to 1/6 tank/hour."
      }
    },
    "rule": "For scheduled valves, calculate each stage's filled fraction before changing the net rate."
  },
  "bfap-b6-pos-01": {
    "trapPerOption": {
      "A": {
        "why": "Coordination does not turn an object into a subject; remove 'Sana and' and 'to I' is clearly wrong.",
        "counter": "The preposition 'to' governs the objective form 'me'."
      },
      "B": {
        "why": "The possessive determiner would be 'my', and 'me' does not modify 'copies'.",
        "counter": "'Me' stands for a person receiving copies and functions as a pronoun object."
      },
      "D": {
        "why": "A reflexive form would be 'myself' and would need an appropriate coreferential antecedent.",
        "counter": "'Me' is an ordinary first-person singular objective pronoun, not reflexive."
      }
    },
    "rule": "Prepositions govern objective pronouns: to me, between you and me, for him and her."
  },
  "bfap-b6-pos-02": {
    "trapPerOption": {
      "A": {
        "why": "Neither -ing word carries tense or agrees as the main finite verb of its clause.",
        "counter": "In (1) the finite verb is 'improves'; in (2) it is 'checked'."
      },
      "B": {
        "why": "This reverses the noun-like and modifier-like roles.",
        "counter": "The whole phrase 'Walking daily' names an activity as subject in (1)."
      },
      "C": {
        "why": "An -ing form is not automatically an adverb; its syntactic job determines its class.",
        "counter": "One heads a noun-like subject phrase and the other heads a participial modifier."
      }
    },
    "rule": "An -ing word naming an activity is a gerund; one modifying a noun is a participle."
  },
  "bfap-b6-pos-03": {
    "trapPerOption": {
      "B": {
        "why": "Here 'must' accompanies 'have left' and comments on likelihood rather than describing physical force.",
        "counter": "The context supports an inference that departure is the best explanation for darkness."
      },
      "C": {
        "why": "A conjunction links grammatical units; 'must' sits inside the verb phrase 'must have left'.",
        "counter": "Modal auxiliaries precede other verb forms and express necessity, possibility or deduction."
      },
      "D": {
        "why": "'Must' gives no location information.",
        "counter": "It expresses epistemic modality—confidence in a conclusion—not place."
      }
    },
    "rule": "Must have + past participle can express a confident deduction about the past."
  },
  "bfap-b6-pos-04": {
    "trapPerOption": {
      "A": {
        "why": "'Although the road was narrow' cannot stand as the complete main clause here and depends on the following clause.",
        "counter": "Subordinators such as although, because and unless introduce dependent clauses."
      },
      "B": {
        "why": "'Although' is followed by a full subject–finite-verb clause, not merely a noun object.",
        "counter": "A preposition such as despite would take a noun phrase: 'despite the narrow road'."
      },
      "D": {
        "why": "'Although' does not replace or refer to a noun as who/which/that can.",
        "counter": "It marks a concessive relationship between two clauses."
      }
    },
    "rule": "Although + subject + finite verb forms a subordinate concessive clause."
  },
  "bfap-b6-pos-05": {
    "trapPerOption": {
      "A": {
        "why": "'Asleep' is not a tensed verb; in the first sentence 'is' is the finite linking verb.",
        "counter": "It describes the subject's state as a subject complement adjective."
      },
      "B": {
        "why": "The word names a state, not a countable person or thing.",
        "counter": "Its restriction concerns adjective position, not noun number."
      },
      "C": {
        "why": "Many adjectives freely occur attributively, as in 'the sleeping patient' or 'the awake patient'.",
        "counter": "Only certain a-adjectives such as asleep, awake and afraid are chiefly predicative."
      }
    },
    "rule": "Predicative adjectives follow linking verbs; 'asleep' normally becomes 'sleeping' before a noun."
  },
  "bfap-b6-pos-06": {
    "trapPerOption": {
      "A": {
        "why": "Surface position alone is insufficient; 'looked the reference up' shows particle mobility, unlike '*climbed the ladder up' with the same meaning.",
        "counter": "'Look up' forms a phrasal verb, whereas 'up the ladder' is a directional prepositional phrase."
      },
      "C": {
        "why": "'Up' does not describe a property of the reference or join two clauses.",
        "counter": "It completes the verb's idiomatic meaning in one case and expresses direction in the other."
      },
      "D": {
        "why": "Neither sentence uses 'up' to coordinate elements or to name a concept.",
        "counter": "Context and complement structure distinguish a particle from a preposition."
      }
    },
    "rule": "Test syntax, not spelling: phrasal-verb particles combine idiomatically with verbs; prepositions govern objects."
  },
  "bfap-b6-comp-01": {
    "trapPerOption": {
      "A": {
        "why": "The passage explicitly says savings were modest and proposes more battery capacity.",
        "counter": "Reliability during outages, not zero energy cost, drove the main benefit."
      },
      "B": {
        "why": "Lower bill savings did not make the project a failure; evening attendance doubled.",
        "counter": "The author contrasts a modest expected gain with a larger unexpected benefit."
      },
      "C": {
        "why": "This contradicts the celebrated expansion of evening study.",
        "counter": "The proposal supports evening reliability by strengthening battery storage."
      }
    },
    "rule": "Track an expectation–outcome contrast; the main idea usually lies in the outcome and resulting implication."
  },
  "bfap-b6-comp-02": {
    "trapPerOption": {
      "A": {
        "why": "The trial reports lower millet yield in wet years and explicitly rejects universal replacement.",
        "counter": "Millet's advantage is drought resilience and price stability on vulnerable plots."
      },
      "B": {
        "why": "This reverses the agronomist's site-specific recommendation.",
        "counter": "Wheat is retained where dependable irrigation reduces drought risk."
      },
      "D": {
        "why": "Both yield and price were measured, and plot allocation is based directly on water stress.",
        "counter": "The recommendation integrates yield stability with local water availability."
      }
    },
    "rule": "A qualified recommendation supports a conditional inference, not an absolute claim."
  },
  "bfap-b6-comp-03": {
    "trapPerOption": {
      "A": {
        "why": "The preceding sentence explicitly credits images with remote access to morphology and labels.",
        "counter": "The final sentence identifies limits of images, not their total uselessness."
      },
      "B": {
        "why": "No cost comparison between sequencing and photography is made.",
        "counter": "DNA, microscopy and chemistry are examples of information requiring physical material."
      },
      "C": {
        "why": "Cabinet storage preserves specimens; it is not described as an imaging technology.",
        "counter": "The sentence justifies retaining original specimens alongside their digital records."
      }
    },
    "rule": "For author's-purpose questions, ask what work the final examples perform in the whole passage."
  },
  "bfap-b6-comp-04": {
    "trapPerOption": {
      "B": {
        "why": "This interprets an idiom word for word and ignores the context of evidence and reliability.",
        "counter": "The expression advises cautious belief, not seasoning."
      },
      "C": {
        "why": "This is the opposite of responding to an unverified generalisation cautiously.",
        "counter": "A pinch of salt signals doubt and the need for corroboration."
      },
      "D": {
        "why": "That might be described as spicing up a story, not taking it with a pinch of salt.",
        "counter": "The editor is warning against credulity rather than requesting exaggeration."
      }
    },
    "rule": "Take something with a pinch of salt = do not accept it uncritically."
  },
  "bfap-b6-comp-05": {
    "trapPerOption": {
      "A": {
        "why": "The literal reading ignores the workplace planning context.",
        "counter": "The idiom refers to shared understanding, not physical pages."
      },
      "C": {
        "why": "Agreeing to disagree preserves disagreement rather than establishing alignment.",
        "counter": "Being on the same page means sharing key assumptions and expectations."
      },
      "D": {
        "why": "No rivalry or promotion is implied by the expression.",
        "counter": "The meeting coordinates the equipment plan and its financial requirements."
      }
    },
    "rule": "On the same page = in agreement or sharing the same understanding."
  },
  "bfap-b6-comp-06": {
    "trapPerOption": {
      "A": {
        "why": "This reverses the outcome; the delay seemed bad but led to something good.",
        "counter": "A blessing in disguise begins as an apparent setback and reveals a hidden advantage."
      },
      "B": {
        "why": "The noun 'blessing' here means a benefit, not a public religious statement.",
        "counter": "'In disguise' means the benefit was not obvious when the delay occurred."
      },
      "D": {
        "why": "She missed that bus; the phrase explains the fortunate consequence of the delay.",
        "counter": "The unexpected meeting is the hidden benefit."
      }
    },
    "rule": "A blessing in disguise = hidden good fortune arising from an apparent setback."
  },
  "lr-b6-t05-01": {
    "trapPerOption": {
      "B": {
        "why": "Faster delayed handwriting preserves the separation between patient, tube and label that causes mismatches.",
        "counter": "Point-of-care labelling removes the identification gap rather than merely speeding up the risky step."
      },
      "C": {
        "why": "Offering fewer tests does not ensure that the remaining tubes belong to the stated patients.",
        "counter": "The bottleneck is specimen identification, not the breadth of clinical tests."
      },
      "D": {
        "why": "Deleting records is unsafe, destroys clinical information and does not correctly identify new specimens.",
        "counter": "A safe response verifies identity at collection and handles rejected samples through a redraw protocol."
      }
    },
    "rule": "Choose the action that removes the identified failure point with a practical, proportionate control."
  },
  "lr-b6-t05-02": {
    "trapPerOption": {
      "A": {
        "why": "Removing protective guards increases exposure to the hazard rather than teaching safe operation.",
        "counter": "Training must include correct guard use and emergency stops, not defeat protective equipment."
      },
      "B": {
        "why": "This is disproportionate and sacrifices the educational purpose when supervised training can control the stated cause.",
        "counter": "Restrict only untrained operation until competency is demonstrated."
      },
      "C": {
        "why": "An examination date does not give new students the missing operational and emergency skills.",
        "counter": "Access control tied to practical safety instruction addresses the injury mechanism directly."
      }
    },
    "rule": "For preventable procedural accidents, control access through training and demonstrated competence."
  },
  "lr-b6-t05-03": {
    "trapPerOption": {
      "B": {
        "why": "Advice alone cannot recover water already lost through cracked banks.",
        "counter": "Repairing the conveyance loss increases the water actually reaching those farms."
      },
      "C": {
        "why": "A display consumes resources and leaves the distributary's seepage untouched.",
        "counter": "The intervention must act on the failing final reach and measure delivery."
      },
      "D": {
        "why": "Cutting off supply guarantees worse shortages instead of reducing conveyance losses.",
        "counter": "Rehabilitating the leaking section preserves flow for downstream users."
      }
    },
    "rule": "Match an infrastructure remedy to the measured location and mechanism of loss, then verify the outcome."
  },
  "lr-b6-t05-04": {
    "trapPerOption": {
      "A": {
        "why": "This penalises candidates for a system failure the statement says prevented submission.",
        "counter": "A receipt/log-based remedy distinguishes affected timely attempts while fixing capacity."
      },
      "B": {
        "why": "Abandoning selection standards is unrelated to repairing fair access to the application system.",
        "counter": "The goal is reliable submission for eligible applicants, not removal of eligibility."
      },
      "C": {
        "why": "Concentrating attempts at the deadline intensifies peak load and reproduces the failure.",
        "counter": "Capacity, autosave and a bounded outage remedy address both cause and fairness."
      }
    },
    "rule": "For a documented system outage, fix capacity and provide a targeted, verifiable remedy—not collective punishment."
  },
  "lr-b6-t05-05": {
    "trapPerOption": {
      "A": {
        "why": "This preserves the reactive trigger that guarantees a gap between depletion and replenishment.",
        "counter": "Reorder thresholds must act before stock reaches zero, accounting for lead time."
      },
      "C": {
        "why": "Indiscriminate buying worsens tied-up funds and wastage without ensuring the right essentials arrive on time.",
        "counter": "Consumption-based controls allocate inventory to actual clinical demand."
      },
      "D": {
        "why": "Changing labels hides the problem rather than maintaining patient supply.",
        "counter": "The operational need is proactive stock management of genuinely essential items."
      }
    },
    "rule": "Prevent stockouts with demand- and lead-time-based reorder points, not post-depletion purchasing."
  },
  "lr-b6-t05-06": {
    "trapPerOption": {
      "A": {
        "why": "Removing later capacity concentrates demand further into the already unsafe peak.",
        "counter": "Spreading class starts lets existing underused trips absorb passengers safely."
      },
      "B": {
        "why": "Relabelling capacity does not reduce physical crowding or its safety risk.",
        "counter": "Demand itself must be shifted or real peak capacity increased."
      },
      "D": {
        "why": "This preserves perfect synchronisation, the cause of the single-trip surge.",
        "counter": "Staggered blocks reduce simultaneous arrivals while retaining service."
      }
    },
    "rule": "When a sharp peak coexists with idle nearby capacity, shift demand timing or add real peak capacity."
  },
  "lr-b6-t06-01": {
    "trapPerOption": {
      "B": {
        "why": "Receiving extra tail-end water does not itself line the upstream watercourses.",
        "counter": "Lining reduces seepage, which explains why more of the same release reaches the tail end."
      },
      "C": {
        "why": "There is a direct engineering mechanism from lining to reduced loss, so a third hidden cause is unnecessary.",
        "counter": "The first intervention explains the measured delivery improvement in the second."
      },
      "D": {
        "why": "The shared pilot farms and unchanged head-release deliberately link the intervention and outcome.",
        "counter": "Reduced seepage is the direct causal bridge between I and II."
      }
    },
    "rule": "Prefer a direct stated mechanism over an invented common cause; check the direction of that mechanism."
  },
  "lr-b6-t06-02": {
    "trapPerOption": {
      "A": {
        "why": "Passengers arriving late at offices does not mechanically break railway signalling earlier that morning.",
        "counter": "The rush-hour train stoppage explains the delayed arrivals, so causality runs from II to I."
      },
      "B": {
        "why": "The signalling failure is itself a sufficient direct disruption of the commute rather than a parallel symptom.",
        "counter": "Statement II names the transport failure producing Statement I's delays."
      },
      "D": {
        "why": "The same morning, commuter population and rush-hour timing establish a direct operational connection.",
        "counter": "A halted mainline service and late commuters are causally linked, not unrelated events."
      }
    },
    "rule": "Use chronology plus mechanism: an earlier transport failure can cause later arrival delays."
  },
  "lr-b6-t06-03": {
    "trapPerOption": {
      "A": {
        "why": "An increase in medical cases does not cause office thermostats and cooling systems to run continuously.",
        "counter": "The exceptional heatwave independently drives both illness and cooling demand."
      },
      "B": {
        "why": "Running building cooling does not explain a citywide surge in heat exhaustion; cooling normally mitigates indoor heat.",
        "counter": "Both observations trace back to extreme ambient heat, not to one another."
      },
      "C": {
        "why": "The explicitly shared exceptional heatwave is a single common driver of both outcomes.",
        "counter": "High temperatures simultaneously raise heat illness and air-conditioning use."
      }
    },
    "rule": "When two outcomes share an explicit external driver, classify them as effects of a common cause."
  },
  "lr-b6-t06-04": {
    "trapPerOption": {
      "B": {
        "why": "Biometric attendance at a college has no stated mechanism for changing the library's weekend timetable.",
        "counter": "The library responds to its own accessibility survey, not to college attendance fraud."
      },
      "C": {
        "why": "Longer weekend library hours do not cause a college to install identity checks.",
        "counter": "Proxy sign-ins and weekday inaccessibility are separate problems in separate institutions."
      },
      "D": {
        "why": "Each statement supplies a different specific trigger, with no shared cause linking proxy attendance and library access.",
        "counter": "The reforms are parallel responses to independent local evidence."
      }
    },
    "rule": "Parallel policy changes can have independent causes; matching category is not causal connection."
  },
  "lr-b6-t06-05": {
    "trapPerOption": {
      "A": {
        "why": "Smaller releases in a later season cannot retroactively deposit years of sediment.",
        "counter": "Reduced storage was accumulated first and limited the water buffer available later."
      },
      "B": {
        "why": "Inflow and demand are held unchanged, and lost storage directly limits dry-season buffering.",
        "counter": "The physical capacity loss in I explains the reduced sustainable releases in II."
      },
      "D": {
        "why": "Both concern the same reservoir's storage-to-release function, with confounding flow and demand changes excluded.",
        "counter": "Siltation directly diminishes the reserve that supports dry-season supply."
      }
    },
    "rule": "Reduced storage capacity directly reduces buffering ability when inflow and demand are controlled."
  },
  "lr-b6-t06-06": {
    "trapPerOption": {
      "A": {
        "why": "Damaged leaves are an outcome of feeding larvae; the leaf damage did not create the earlier infestation.",
        "counter": "Armyworm caterpillars chew maize foliage, so the infestation explains the reported damage."
      },
      "C": {
        "why": "Although weather may favour an outbreak, the infestation itself is the immediate biological cause of chewing injury.",
        "counter": "A direct pest-feeding mechanism connects II to I."
      },
      "D": {
        "why": "The matching crop, district and characteristic leaf injury establish a direct pest–damage relationship.",
        "counter": "The two observations are infestation and its consequence, not unrelated farm reports."
      }
    },
    "rule": "Match the observed symptom to the biological agent that directly produces it."
  }
}
