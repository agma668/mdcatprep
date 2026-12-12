// Per-option distractor autopsies for Batch t5-batch1-gaps (147 original items):
//   Chemistry (84): C-03, C-04, C-05, C-07, C-17, C-19, C-20 × 12
//   Physics (60):   P-04 × 12, P-08 × 16, P-11 × 12, P-13 × 20
//   Logical Reasoning (3): LR-01 Critical Thinking × 2, LR-05 Course of Action × 1
//
// Authored 2026-12-11 against each item's stem, options and worked rationale. Keyed by
// stable question `key`; the keyed letter is never autopsied, and each wrong option gets
// the specific misconception (`why`) plus a decisive check (`counter`) and exam `rule`.

import type { DistractorAutopsy } from "./distractor-autopsies.ts";

export const BATCH1_GAP_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "chem-c03-01": {
    trapPerOption: {
      B: { why: "Doubles the answer either by taking 1.0 mol instead of 0.50 mol or by mis-grouping 0.50 as a divisor.", counter: "n = 0.50 mol sits in the numerator: 0.50 × 0.0821 × 300 = 12.315 atm·dm³, then divide by 12.3 dm³." },
      C: { why: "Drops the 0.50 mol factor (or divides by 2 a second time) because half a mole 'feels' like half an atmosphere.", counter: "Half a mole halves P relative to 1 mol in the same V and T: 1 mol would give ~2.0 atm, so 0.50 mol gives ~1.0 atm." },
      D: { why: "Reads the container volume 12.3 dm³ as if it were the pressure in atm.", counter: "12.3 is V in the denominator; the numerator nRT ≈ 12.315 atm·dm³ cancels dm³ to leave ~1.0 atm." },
    },
    rule: "Convert °C to K before PV = nRT, keep V in dm³ with R = 0.0821, then compute P = nRT/V.",
  },
  "chem-c03-02": {
    trapPerOption: {
      A: { why: "Multiplies by V₂/V₁ = 300/400 = 0.75 instead of V₁/V₂, predicting pressure drops on compression.", counter: "Compression to 3/4 the volume must raise pressure by 4/3: 750 × 4/3 = 1,000 mmHg." },
      C: { why: "Assumes pressure stays at 750 mmHg despite reducing volume at constant temperature.", counter: "With n and T fixed, fewer wall collisions per unit volume only stay constant if V is unchanged; V fell by 25%." },
      D: { why: "Inverts the ratio the wrong way after adding volumes (750 × 700/... or 400/300 applied to 1,000).", counter: "Check P₁V₁ = 300,000 mmHg·cm³; dividing by V₂ = 300 cm³ gives exactly 1,000 mmHg." },
    },
    rule: "Boyle's law (fixed n, T): P₁V₁ = P₂V₂ — shrinking V raises P in inverse proportion.",
  },
  "chem-c03-03": {
    trapPerOption: {
      A: { why: "Applies the inverse ratio T₁/T₂ = 300/400, shrinking the gas on heating.", counter: "Heating at constant pressure expands gas: V₂ = 250 × (400/300) = 333 cm³, not 250 × (300/400)." },
      B: { why: "Treats volume as independent of temperature or forgets the temperature change entirely.", counter: "Constant pressure lets the container expand; raising absolute T by 4/3 raises V by 4/3." },
      D: { why: "Doubles volume by adding 100 °C as if absolute temperature doubled from 27 °C to 127 °C.", counter: "127 + 273 = 400 K versus 300 K is a 4/3 rise, not 2×; Celsius intervals are not ratios." },
    },
    rule: "Charles's law: V₂ = V₁(T₂/T₁) with both temperatures converted from °C to kelvin first.",
  },
  "chem-c03-04": {
    trapPerOption: {
      A: { why: "Equates pressure directly with molecular KE at any volume, forgetting P also depends on n/V.", counter: "P = nRT/V rises with more moles or smaller volume at the same T without changing per-molecule KE = (3/2)kBT." },
      B: { why: "Assumes heavier gas molecules carry more kinetic energy at the same temperature.", counter: "Equal T gives equal (1/2)mv² mean energy; heavier molecules move more slowly so m cancels in u_rms = √(3RT/M)." },
      C: { why: "Uses √T (which belongs to rms speed) and Celsius degrees (whose zero is arbitrary) instead of kelvin.", counter: "KE ∝ T_K linearly, while speed ∝ √T_K; 0 °C is 273 K, where classical translational KE is non-zero." },
    },
    rule: "Mean translational KE = (3/2)kBT per molecule: kelvin T alone sets it, independent of molecular mass.",
  },
  "chem-c03-05": {
    trapPerOption: {
      A: { why: "Inverts pressure and volume powers as though R = nT/(PV) or R = P/(nTV).", counter: "From PV = nRT, R = PV/(nT): P·V in numerator (atm·dm³), n·T in denominator (mol·K)." },
      C: { why: "Flips the kelvin exponent to K·mol⁻¹ and drops pressure/volume dimensions.", counter: "Joule = Pa·m³ = energy, so J·K⁻¹·mol⁻¹ has K⁻¹; K·mol⁻¹ cannot cancel T in nRT." },
      D: { why: "Uses SI Pa·m³·K⁻¹ but omits per-mole, matching an extensive gas capacity rather than molar R.", counter: "Divide by amount n as well: Pa·m³·K⁻¹·mol⁻¹ = J·K⁻¹·mol⁻¹ = 8.314, not R without mol⁻¹." },
    },
    rule: "Derive R's units from R = PV/(nT); J·K⁻¹·mol⁻¹ and dm³·atm·K⁻¹·mol⁻¹ are its SI and lab forms.",
  },
  "chem-c03-06": {
    trapPerOption: {
      A: { why: "Rounds 5.6 dm³ up to one mole or treats 5.6 / 22.4 as ~1 instead of 1/4.", counter: "22.4 = 4 × 5.6, so 5.6 dm³ is one quarter of a molar volume = 0.25 mol." },
      B: { why: "Halves a mole by confusing 5.6 dm³ with 11.2 dm³ (the half-mole volume at STP).", counter: "0.50 mol would occupy 11.2 dm³ at STP; 5.6 dm³ is half of that = 0.25 mol." },
      D: { why: "Multiplies by the ratio 22.4 / 5.6 = 4 as if moles increased when volume is smaller.", counter: "Four moles at STP need 4 × 22.4 = 89.6 dm³; divide volume by molar volume, never multiply." },
    },
    rule: "At STP (0 °C, 1 atm) ideal molar volume is 22.4 dm³·mol⁻¹: n = V / 22.4.",
  },
  "chem-c03-07": {
    trapPerOption: {
      A: { why: "Reverses both conditions: low P and high T are where real gases approach ideality most closely.", counter: "Large separation at low P and high KE at high T minimise both attraction and finite-size effects." },
      B: { why: "Gets low T right for attractions but keeps low P, where molecules are too far apart to interact strongly.", counter: "Low T helps attractions compete with KE only when high P brings molecules close together." },
      C: { why: "Combines high P (favours finite-volume deviation) with high T (which masks attractions).", counter: "High T strengthens disruptive thermal motion; strongest overall departure pairs high P with LOW T." },
    },
    rule: "Non-ideality grows at high P (finite molecular volume) and low T (attractions beat thermal motion).",
  },
  "chem-c03-08": {
    trapPerOption: {
      B: { why: "Describes an ideal-gas assumption (zero molecular volume) that cannot by itself make Z < 1.", counter: "Zero molecular size leaves PV = nRT unless attractions lower P; finite size instead pushes Z above 1 at high P." },
      C: { why: "Claims wall collisions become perfectly inelastic, violating KMT energy balance and momentum transfer.", counter: "Real non-ideality comes from intermolecular forces and size while thermal equilibrium still fixes mean KE ∝ T." },
      D: { why: "Invokes T < 0 K on the absolute scale, which is impossible for classical translational equilibrium.", counter: "Kelvin temperature stays positive; measured P drops below nRT/V because attractions pull wall-bound molecules inward." },
    },
    rule: "Z = PV/(nRT) < 1 signals attraction-dominated deviation; Z > 1 at high P signals finite-volume repulsion.",
  },
  "chem-c03-09": {
    trapPerOption: {
      A: { why: "Uses the molar-mass ratio 32/2 = 16 without taking the square root.", counter: "Set (1/2)m_H v_H² = (1/2)m_O v_O²: v_H/v_O = √(m_O/m_H) = √16 = 4." },
      B: { why: "Inverts the mass ratio and misses the square root, making lighter H₂ slower than O₂.", counter: "Lighter molecules at the same KE move faster, never slower: √32/√2 = 4 times faster." },
      D: { why: "Confuses equal average kinetic energy at a given T with equal molecular speed.", counter: "(1/2)mv² is equal only if smaller m pairs with larger v²; speeds differ by √(M₂/M₁) = 4." },
    },
    rule: "Equal T means equal mean KE, so u_rms = √(3RT/M) scales inversely with √M, not M.",
  },
  "chem-c03-10": {
    trapPerOption: {
      A: { why: "Claims molecules stop colliding at high pressure — collisions actually become much more frequent.", counter: "Crowding increases collision rate; b accounts for space occupied by the molecules themselves, reducing free volume V − nb." },
      B: { why: "Treats gravity as the cause of high-density ideal-gas failure in a laboratory cylinder.", counter: "Over container scales gravitational energy mgh is tiny beside kBT; high-P deviation is short-range packing, not settling." },
      C: { why: "Assumes ordinary compression breaks covalent bonds inside gas molecules.", counter: "Non-ideal P–V behaviour occurs well below bond-dissociation conditions; molecular size and intermolecular forces suffice." },
    },
    rule: "Van der Waals (P + a n²/V²)(V − nb) = nRT: b corrects finite molecular volume at high density.",
  },
  "chem-c03-11": {
    trapPerOption: {
      B: { why: "Averages 1.0 atm and 2.0 atm arithmetically as if the two bulbs had equal volumes.", counter: "Volume-weight the pressures: (2.0 × 1.0 + 3.0 × 2.0)/5.0 = 8.0/5.0 = 1.6 atm, weighted toward the larger bulb." },
      C: { why: "Keeps the higher initial pressure 2.0 atm even though O₂ expands into extra volume.", counter: "O₂ alone expands 3.0 → 5.0 dm³ (partial P = 1.2 atm) and N₂ expands 2.0 → 5.0 dm³ (0.4 atm); total = 1.6 atm < 2.0." },
      D: { why: "Counts only the oxygen contribution 2.0 × 3.0 / 5.0 = 1.2 atm and forgets N₂.", counter: "Add Dalton partial pressures: P_N2 = 0.4 atm plus P_O2 = 1.2 atm = 1.6 atm." },
    },
    rule: "Mixing non-reacting gases at fixed T conserves total nRT: P_f(V₁ + V₂) = P₁V₁ + P₂V₂.",
  },
  "chem-c03-12": {
    trapPerOption: {
      A: { why: "Holds pressure fixed while claiming density doubles — both contradict fixed mass and rigid volume.", counter: "m and V cannot change in a sealed rigid cylinder, so density is constant; doubling T_K doubles P to 4.0 atm." },
      C: { why: "Gets P = 4.0 atm right but assumes faster molecules mean higher mass per unit volume.", counter: "Density depends on mass and volume, not speed; heating changes momentum per collision, not how many kg occupy the cylinder." },
      D: { why: "Drops pressure to 1 atm and halves density as if the gas expanded to twice its volume.", counter: "A rigid steel cylinder prevents expansion: V is fixed, so P rises with T (4.0 atm) and ρ stays constant." },
    },
    rule: "Rigid sealed vessel: density m/V is constant while P ∝ T_K at fixed n and V.",
  },
  "chem-c04-01": {
    trapPerOption: {
      A: { why: "Assumes doubling liquid moles doubles vapour pressure like adding gas moles to a rigid empty tank.", counter: "Liquid is a condensed reservoir: escape rate per unit area depends on T, so equilibrium vapour pressure returns to the same value once excess vapour condenses." },
      B: { why: "Thinks extra liquid dilutes or absorbs all vapour so pressure collapses to zero.", counter: "As long as both liquid and vapour coexist at fixed T, evaporation balances condensation at the same saturated pressure, never zero." },
      D: { why: "Confuses adding solute/raising external pressure with adding more pure solvent at fixed external pressure.", counter: "Pure water's boiling point at fixed P_ext is set by its P_vap(T) curve; more pure liquid changes boil-off time, not boiling temperature." },
    },
    rule: "Saturated vapour pressure of a pure liquid at fixed T is an intensive equilibrium property, independent of liquid amount.",
  },
  "chem-c04-02": {
    trapPerOption: {
      A: { why: "Reverses the pressure effect, guessing easier bubble expansion means a higher boiling point.", counter: "Lower P_ext needs less vapour pressure to form bulk bubbles, reached earlier on the P_vap(T) curve (~90 °C at 70 kPa)." },
      B: { why: "Memorises 100 °C without recalling that 100 °C is water's NORMAL boiling point at 1 atm.", counter: "100 °C applies at 101.3 kPa; on a mountain P_ext < 1 atm, so boiling shifts below 100 °C." },
      C: { why: "Blames dissolved-air removal for boiling point rather than vapour–external pressure equality.", counter: "Dissolved gases affect degassing/bumping slightly, but bulk boiling is governed by P_vap(T) = P_ext ≈ 70 kPa." },
    },
    rule: "Boiling starts when P_vap(T) = P_external; lower ambient pressure lowers the boiling temperature.",
  },
  "chem-c04-03": {
    trapPerOption: {
      B: { why: "Reverses the sign of enthalpy: vaporisation absorbs latent heat (endothermic), not releases it.", counter: "Breaking liquid attractions needs energy input; condensation releases heat, evaporation draws it from skin/liquid." },
      C: { why: "Claims surface water molecules have zero hydrogen bonding before evaporating.", counter: "Surface molecules retain attractions (which cause surface tension); only the tail with enough KE overcomes them and escapes." },
      D: { why: "Swaps evaporation with condensation and still assigns heat absorption to it.", counter: "Vapour condensing on skin RELEASES latent heat (steam burns); evaporation cools by preferential loss of energetic molecules." },
    },
    rule: "Evaporation removes high-KE surface molecules and latent heat, cooling the remaining liquid.",
  },
  "chem-c04-04": {
    trapPerOption: {
      A: { why: "Simply reverses the entire experimental boiling-point order.", counter: "Normal b.p. values: CH₄ −161.5 °C, NH₃ −33 °C, HF +19.5 °C, H₂O +100 °C — read low to high." },
      C: { why: "Places HF below NH₃ by counting N–H bonds or molar mass instead of bond polarity and actual boiling points.", counter: "H–F is far more polar than N–H: HF boils at +19.5 °C versus NH₃ at −33 °C, while H₂O's four-H-bond network tops both." },
      D: { why: "Puts non-polar CH₄ above hydrogen-bonded NH₃ because carbon sits in Period/Group 14.", counter: "CH₄ has no permanent dipole or H-bonding; its London forces give −161.5 °C, far below NH₃." },
    },
    rule: "Boiling point rises with stronger IMF: dispersion-only CH₄ < H-bonded NH₃ < HF < 3D-network H₂O.",
  },
  "chem-c04-05": {
    trapPerOption: {
      A: { why: "Says freezing removes intermolecular forces — solids are held by stronger/more ordered attractions, not fewer.", counter: "Ice forms more persistent hydrogen bonds than liquid; the openness of their geometry, not absence of IMF, lowers density." },
      B: { why: "Assumes a phase change alters intramolecular O–H polarity into non-polar molecules.", counter: "H₂O stays polar in all three phases; only intermolecular arrangement changes on freezing." },
      C: { why: "Claims ice packs closer than any liquid state, which would make ice sink.", counter: "Tetrahedral four-coordination creates hexagonal channels; floating ice proves ρ_ice < ρ_water." },
    },
    rule: "Ice Ih is an open tetrahedral H-bond network; melting partially collapses it, making liquid water denser (max ρ near 4 °C).",
  },
  "chem-c04-06": {
    trapPerOption: {
      B: { why: "Imports the ideal-gas rule (η_gas rises with T) directly into a hydrogen-bonded liquid.", counter: "Liquids flow by escaping attractive cages; added thermal energy helps molecules slip past neighbours, lowering viscosity." },
      C: { why: "Treats viscosity as temperature-independent like a pure material constant.", counter: "Viscous drag in liquids changes steeply with T — warm glycerol or honey pours much more easily than cold." },
      D: { why: "Claims hydrogen bonds strengthen on heating and make viscosity infinite.", counter: "Heating disrupts, not strengthens, hydrogen-bond structure, so resistance to flow decreases rather than diverging." },
    },
    rule: "Liquid viscosity falls with rising T as cohesive resistance to layer motion is overcome (opposite to gases).",
  },
  "chem-c04-07": {
    trapPerOption: {
      A: { why: "Picks trihydric glycerol, whose three –OH groups per molecule give strong H-bonding and very low vapour pressure.", counter: "More H-bonding sites hold molecules in the liquid; glycerol is far less volatile than ether." },
      C: { why: "Chooses water's familiar boiling behaviour instead of comparing room-temperature volatility.", counter: "Water's extensive H-bond network keeps P_vap ≈ 3.2 kPa at 25 °C versus ~59 kPa for diethyl ether near 20–25 °C." },
      D: { why: "Selects monohydric propan-1-ol (b.p. 97 °C) over non-H-bonding ethoxyethane (b.p. 34.6 °C).", counter: "Lower normal boiling point signals higher vapour pressure at 25 °C: ether ≫ alcohols/water." },
    },
    rule: "Higher vapour pressure at fixed T = higher volatility = weaker net intermolecular attraction.",
  },
  "chem-c04-08": {
    trapPerOption: {
      A: { why: "Fixes both processes at 100 °C regardless of liquid identity or pressure.", counter: "Puddles evaporate well below 100 °C, and boiling point varies with liquid and external pressure." },
      B: { why: "Swaps the spatial definitions of surface evaporation and bulk boiling.", counter: "Bubbles forming inside the hot liquid define boiling; quiet loss from an exposed surface defines evaporation." },
      D: { why: "Requires zero external pressure (vacuum) before any evaporation can happen.", counter: "Evaporation occurs into open air whenever P_vap exceeds ambient partial pressure of that vapour — no vacuum needed." },
    },
    rule: "Evaporation: surface-only, any T; boiling: bulk bubble growth when P_vap = P_ext.",
  },
  "chem-c04-09": {
    trapPerOption: {
      B: { why: "Applies the mountain (lower-pressure) effect inside a sealed cooker where steam raises pressure.", counter: "Trapped steam pushes P above 1 atm, raising boiling point toward ~120 °C, not lowering it." },
      C: { why: "Claims pressurisation removes latent heat from water rather than supplying heat of condensation.", counter: "Steam condensing on food RELEASES latent heat at the higher boiling temperature." },
      D: { why: "Says molecules stop escaping — dynamic evaporation/condensation continues throughout boiling.", counter: "Boiling still converts water to steam; higher pressure simply requires higher T for P_vap = P_ext." },
    },
    rule: "Higher external pressure raises boiling temperature; moist heat above 100 °C speeds cooking.",
  },
  "chem-c04-10": {
    trapPerOption: {
      A: { why: "Attributes halogen volatility differences to hydrogen bonding, which needs H bonded to N/O/F.", counter: "Neither Br₂ nor I₂ contains hydrogen; both are non-polar X₂ held only by dispersion." },
      C: { why: "Invokes ionic bonding between neutral I₂ molecules in a molecular crystal.", counter: "Solid iodine consists of discrete covalent I₂ molecules (visible as violet vapour), not an ionic salt lattice." },
      D: { why: "Gives symmetrical I₂ a permanent dipole while denying one to equally symmetrical Br₂.", counter: "Homonuclear X₂ has zero permanent dipole; instantaneous induced dipoles grow with I₂'s larger electron cloud." },
    },
    rule: "For non-polar molecules, boiling/sublimation ease falls as electron count and polarisability raise London dispersion.",
  },
  "chem-c04-11": {
    trapPerOption: {
      A: { why: "Reverses cohesion versus adhesion — that is mercury in glass, which forms a convex meniscus and is depressed.", counter: "Water wets Si–OH glass because water–glass attraction beats water–water cohesion, pulling the edge upward." },
      B: { why: "Blames capillary rise on zero surface tension; zero surface tension would give no restoring pull along the meniscus.", counter: "Surface tension acting along the curved interface supports the risen column against ρgh." },
      D: { why: "Invents downward ion pull while the observed column rises upward against gravity.", counter: "Gravity resists the rise; wetting adhesion plus surface tension drives it upward." },
    },
    rule: "Concave meniscus + capillary rise: adhesion to wall > liquid cohesion; convex (Hg): cohesion > adhesion.",
  },
  "chem-c04-12": {
    trapPerOption: {
      A: { why: "Claims lowering pressure increases intermolecular bond energies.", counter: "IMF strength is intrinsic at a given T; vacuum changes the external threshold P_ext that P_vap must match." },
      B: { why: "Reverses the direction — that describes a pressure cooker, not vacuum distillation.", counter: "Lower P_ext is matched at lower P_vap, which occurs at lower temperature." },
      C: { why: "Assumes vacuum removes ΔH_vap; latent heat is still required to vaporise the liquid.", counter: "Heat input still supplies ΔH_vap at the lower boiling T; vacuum changes boiling point, not enthalpy into zero." },
    },
    rule: "Reducing P_ext lowers boiling T along the liquid's P_vap(T) curve, protecting heat-labile compounds.",
  },
  "chem-c05-01": {
    trapPerOption: {
      A: { why: "Uses electrical conductivity as the dividing line — diamond and NaCl are crystalline insulators, some glasses conduct ionically.", counter: "Distinguish by structural order and melting behaviour, not whether electrons or ions carry current." },
      C: { why: "Restricts amorphous solids to elements and crystals to compounds; SiO₂ forms both quartz and glass, and amorphous polymers/alloys exist.", counter: "Composition can be identical (SiO₂, C); arrangement over long distances is what differs." },
      D: { why: "Reverses cleavage: regular crystal planes give defined cleavage, while glass fractures conchoidally.", counter: "Periodic weak/repulsive slip planes exist only in ordered crystals; amorphous glass has no lattice plane to follow." },
    },
    rule: "Crystalline = long-range periodic order, sharp T_m, often anisotropic; amorphous = short-range order, softening range.",
  },
  "chem-c05-02": {
    trapPerOption: {
      A: { why: "Treats dry ice as a continuous covalent network like SiO₂ instead of discrete linear O=C=O molecules.", counter: "Intramolecular C=O bonds stay inside each CO₂ molecule; only weak intermolecular forces hold dry ice together." },
      B: { why: "Labels iodine metallic — I₂ is a molecular halogen solid, not cations in an electron sea.", counter: "Violet iodine vapour and low sublimation temperature show discrete I₂ molecules bound by dispersion." },
      D: { why: "Breaks diamond into C₄ molecules; diamond bonds every sp³ carbon tetrahedrally across the whole crystal.", counter: "Continuous C–C σ networking explains diamond's extreme hardness and very high sublimation/melting temperature." },
    },
    rule: "Classify lattice particles: ionic (NaCl), molecular discrete units (CO₂, I₂), covalent network (diamond, SiC), metallic (Cu).",
  },
  "chem-c05-03": {
    trapPerOption: {
      A: { why: "Proposes mobile carbon ions; neither allotrope is ionic.", counter: "Conductivity in graphite is electronic within sheets, not electrolytic migration of C ions." },
      B: { why: "Describes diamond's sp³ bonding, where no free π carrier remains, not graphite's.", counter: "Graphite uses only three σ electrons per carbon, leaving the fourth in delocalised π orbitals." },
      C: { why: "Blames interlayer metallic cations; weak interlayer forces in graphite are van der Waals, with no cations.", counter: "Conduction runs along each sp² sheet via overlapping p orbitals; interlayer forces only allow easy sliding." },
    },
    rule: "Graphite: 3 σ bonds + delocalised p/π system per sp² C; diamond: 4 localised σ bonds per sp³ C.",
  },
  "chem-c05-04": {
    trapPerOption: {
      B: { why: "Equates unit cell with one molecule — covalent networks and ionic crystals have no discrete molecules in the lattice.", counter: "Count fractional atoms/ions inside the cell; networks repeat motifs, not standalone molecules." },
      C: { why: "Confuses macroscopic crystal faces with the sub-nanometre crystallographic repeat unit.", counter: "Faces reflect growth habit; translating the microscopic unit cell builds those macroscopic faces." },
      D: { why: "Demands one atom per cube; FCC has 4 atoms/cell and NaCl has 4 formula units/cell.", counter: "Corner/face/edge sharing means most unit cells contain several fractional particles, not one." },
    },
    rule: "A unit cell is the minimal translational repeat block reproducing full lattice symmetry and stoichiometry.",
  },
  "chem-c05-05": {
    trapPerOption: {
      A: { why: "Writes the empirical 1:1 ratio as if one formula unit filled the entire conventional cube.", counter: "Empirical ratio is 1:1, but the cell holds 4 Cl⁻ (1 + 3) and 4 Na⁺ (3 + 1) = 4 NaCl." },
      B: { why: "Counts only body + partial corners or halves the FCC sublattice without edge centres.", counter: "Include all 12 edges (×1/4 = 3) plus body centre (1) for Na⁺ and corners + faces for Cl⁻: 4 each." },
      D: { why: "Counts all 8 corners as whole ions or swaps coordination number with cell contents.", counter: "Corners contribute 8 × 1/8 = 1, not 8; total contents are 4 Na⁺ and 4 Cl⁻." },
    },
    rule: "Count shared lattice sites: corner 1/8, edge 1/4, face 1/2, body 1 → rock salt = 4 NaCl per cell.",
  },
  "chem-c05-06": {
    trapPerOption: {
      A: { why: "Picks the heaviest +1/−1 halide (largest r₀, smallest charge product), which minimises binding here.", counter: "K⁺ and Br⁻ are large singly charged ions: both bigger r₀ and |z₊z₋| = 1 give much smaller |U| than Mg²⁺O²⁻." },
      B: { why: "Chooses familiar NaCl without checking ionic charges — Na⁺Cl⁻ has charge product 1 versus 4 in MgO.", counter: "Quadrupling |z₊z₋| at comparable/smaller separation makes MgO's lattice energy several times NaCl's." },
      C: { why: "Selects small Na⁺F⁻ correctly among Na-halides but overlooks the divalent charges on Mg²⁺ and O²⁻.", counter: "Small radius helps NaF beat NaCl/KBr, yet +2/−2 Coulomb attraction in MgO is far stronger." },
    },
    rule: "Lattice-energy magnitude |U| ∝ |z₊z₋|/r₀: ±2 ions (MgO) dominate ±1 alkali halides; smaller ions beat larger at equal charge.",
  },
  "chem-c05-07": {
    trapPerOption: {
      B: { why: "Assigns fluoride −1, −2, −3, −4 down the series; F is always −1 in alkali fluorides.", counter: "Oxidation states stay Group-1 +1 and halide −1; only cation size changes." },
      C: { why: "Claims heavier alkali metals do not form cations — Group 1 ionisation energy actually decreases downward.", counter: "All form M⁺ readily; larger M⁺ simply sits farther from F⁻, weakening attraction." },
      D: { why: "Turns ionic RbF into a neutral F-containing molecule.", counter: "Alkali fluorides remain ionic solids; decreasing |U| reflects increasing internuclear distance." },
    },
    rule: "Down Group 1 with common F⁻: z stays ±1 while r₀ grows, so |U| ∝ 1/r₀ falls LiF → RbF.",
  },
  "chem-c05-08": {
    trapPerOption: {
      A: { why: "Says bonds inside Na⁺ break — Na⁺ is a single atomic ion with no internal covalent bond.", counter: "Cleave arises between lattice ions when alignment changes from +/− to +/+ and −/−." },
      C: { why: "Applies metallic malleability (electron sea screening) to an ionic solid with localised charges.", counter: "Metals deform because non-directional bonding resists layer slip; NaCl lacks that mobile electron sea." },
      D: { why: "Claims all electrostatic force vanishes on impact; new repulsion actually appears.", counter: "Attraction across the original planes is replaced by strong like-charge repulsion after half-spacingshift." },
    },
    rule: "Ionic brittleness: planar shear brings like charges adjacent → electrostatic repulsion cleaves the crystal.",
  },
  "chem-c05-09": {
    trapPerOption: {
      A: { why: "Assumes slow cooling always makes amorphous powder; quenching, not slow growth, favours amorphous trapping.", counter: "Giving ions time to find ordered sites promotes crystallinity rather than freezing in disorder." },
      B: { why: "Confuses nucleation rate with growth time — rapid cooling creates many tiny nuclei.", counter: "Longer annealing/cooling lets existing faces accrete ions into larger facets instead of many microcrystals." },
      C: { why: "Claims slow cooling prevents solidification below T_m.", counter: "Below melting point the solid is thermodynamically stable; slow cooling lets equilibrium crystal habit develop." },
    },
    rule: "Slow cooling favours fewer nuclei and longer growth time → larger, better-formed crystals; quenching traps defects/fine grains.",
  },
  "chem-c05-10": {
    trapPerOption: {
      B: { why: "Calls silica glass discrete ionic SiO₂ molecules; both forms are corner-sharing covalent SiO₄ networks.", counter: "Si–O bonding remains covalent tetrahedral in glass; it is long-range translational order that is lost." },
      C: { why: "Labels covalent-network quartz metallic.", counter: "Quartz contains no delocalised electron sea; anisotropy comes from directional crystal axes, not metallic bonding." },
      D: { why: "Reverses melting behaviour: glass softens over a range, quartz has a sharp crystalline transition.", counter: "Sharp phase change accompanies long-range order; amorphous glass lacks a single first-order melting point." },
    },
    rule: "Same SiO₄ short-range unit: quartz has long-range periodicity (anisotropic); glass is disordered beyond short range (isotropic).",
  },
  "chem-c05-11": {
    trapPerOption: {
      A: { why: "Converts ions into free electrons — electrolytic conduction still moves Na⁺ and Cl⁻, not an electron sea.", counter: "At electrodes Na⁺ is reduced and Cl⁻ oxidised; through the melt the ions themselves carry charge." },
      C: { why: "Says melting changes ionic bonding into covalent molecules of NaCl.", counter: "Molten NaCl remains ionic; thermal energy frees ions from rigid lattice sites." },
      D: { why: "Removes ionic charge, which would leave no charged carriers at all.", counter: "Ions keep their +1/−1 charges; mobility, not charge creation, switches conduction on." },
    },
    rule: "Ionic conduction needs mobile ions: fixed in solid lattice, mobile in melt or aqueous solution.",
  },
  "chem-c05-12": {
    trapPerOption: {
      A: { why: "Chooses SiC, a covalent-network solid with very high decomposition/sublimation temperature.", counter: "Continuous Si–C σ bonds must break to volatilise SiC — the opposite of weak intermolecular sublimation." },
      B: { why: "Chooses copper, a metallic solid (m.p. 1085 °C) held by non-directional metallic bonding.", counter: "Copper atoms are not discrete non-polar molecules held by dispersion." },
      D: { why: "Chooses MgO, a divalent ionic lattice (m.p. ~2850 °C).", counter: "Breaking Mg²⁺/O²⁻ electrostatic lattice requires enormous thermal energy, unlike dry ice at −78.5 °C." },
    },
    rule: "Non-polar discrete molecules (CO₂) form low-binding molecular solids; network/ionic/metallic solids bind strongly throughout.",
  },
  "chem-c07-01": {
    trapPerOption: {
      A: { why: "Only counts doubling [B] (or adds nothing for [A]), missing the squared dependence on [A].", counter: "[A] contributes 2² = 4 and [B] contributes 2¹ = 2; multiply them: 4 × 2 = 8." },
      B: { why: "Evaluates 2² = 4 for [A] but forgets that [B] was also doubled (order 1).", counter: "Both concentrations changed: k(2A)²(2B) = 8 kA²B, not 4 kA²B." },
      C: { why: "Adds overall orders or multiplies exponents incorrectly (2 + 1 = 3 → 2×3 = 6).", counter: "Overall order 3 for doubling ALL reagents gives 2³ = 8, not 2 × 3." },
    },
    rule: "Multiply rate by each concentration factor raised to its order: (2)² × (2)¹ = 8.",
  },
  "chem-c07-02": {
    trapPerOption: {
      B: { why: "s⁻¹ is first order (n = 1), where concentration cancels completely.", counter: "For n = 2 one concentration unit remains in the denominator: (mol·dm⁻³)⁻¹·s⁻¹ = dm³·mol⁻¹·s⁻¹." },
      C: { why: "mol·dm⁻³·s⁻¹ is the rate unit itself, which equals k's unit only for zero order (n = 0).", counter: "Divide rate by TWO concentration factors for second order, not zero." },
      D: { why: "dm⁶·mol⁻²·s⁻¹ belongs to third order overall (n = 3).", counter: "Count the orders: n = 2 gives dm^(3×1)·mol^(−1)·s⁻¹, not mol⁻²." },
    },
    rule: "Units of k = (rate units)/(concentration units)^n = (mol·dm⁻³·s⁻¹)^(1−n) · dm^(3(n−1)) · s⁻¹.",
  },
  "chem-c07-03": {
    trapPerOption: {
      A: { why: "Divides [A]₀ by 4k or uses half the concentration drop (0.10 instead of 0.20 M).", counter: "Drop is 0.40 − 0.20 = 0.20 mol·dm⁻³; 0.20 / 0.020 = 10 min." },
      C: { why: "Computes complete exhaustion time [A]₀/k = 20 min instead of half-life.", counter: "At t = 20 min [A] would hit 0; reaching 0.20 M takes half that time = 10 min." },
      D: { why: "Imports first-order t₁/₂ = ln2/k = 0.693/0.020 ≈ 35 min into a zero-order reaction.", counter: "ln 2 / k applies only to first order; zero order consumes reactant linearly at constant rate k." },
    },
    rule: "Zero order: [A]₀ − [A] = kt, so t = Δ[A]/k and t₁/₂ = [A]₀/(2k) depends on starting concentration.",
  },
  "chem-c07-04": {
    trapPerOption: {
      A: { why: "Stops after two half-lives (60 min), leaving 25%.", counter: "t₁/₂ = 30 min, so 90 min = 3 half-lives: 100% → 50% → 25% → 12.5%." },
      B: { why: "Stops after one half-life (30 min) or assumes 90 min equals t₁/₂.", counter: "Divide 0.693 by 0.0231 first: t₁/₂ = 30 min, not 90 min." },
      D: { why: "Counts four half-lives (120 min) instead of three.", counter: "90 / 30 = 3 exactly; (1/2)³ = 1/8 = 12.5%." },
    },
    rule: "First order: t₁/₂ = ln 2/k is concentration-independent; n half-lives leave (1/2)ⁿ.",
  },
  "chem-c07-05": {
    trapPerOption: {
      B: { why: "Swaps X and Y orders by reading Exp 2 as doubling Y.", counter: "Exp 1→2 doubles [X] only and doubles rate → order 1 in X; Exp 1→3 doubles [Y] only and quadruples rate → order 2 in Y." },
      C: { why: "Assumes doubling either reagent doubles rate (both first order), ignoring Exp 3's 4× jump.", counter: "8.0 × 10⁻⁴ / 2.0 × 10⁻⁴ = 4 = 2², proving second order in Y." },
      D: { why: "Drops [X] altogether even though Exp 2 changed rate when only [X] changed.", counter: "If X were absent from the law, Exp 1 and Exp 2 would have identical rates; they differ twofold." },
    },
    rule: "Isolate one variable between experiments: rate ratio = (conc ratio)^order.",
  },
  "chem-c07-06": {
    trapPerOption: {
      A: { why: "Treats a catalyst as shifting thermodynamics by altering ΔH.", counter: "Initial and final states are unchanged, so ΔH is fixed; only the pathway barrier changes." },
      C: { why: "Claims K increases — K = exp(−ΔG°/RT) depends on states and T, not mechanism.", counter: "Faster forward AND reverse rates reach the SAME equilibrium composition sooner." },
      D: { why: "Confuses a catalytic intermediate cycle with a stoichiometric reactant.", counter: "Catalyst participates in steps but is regenerated overall, so tiny amounts turn over many reactant moles." },
    },
    rule: "Catalysts lower Eₐ forward and reverse via a regenerated pathway; ΔH, ΔG° and K stay unchanged.",
  },
  "chem-c07-07": {
    trapPerOption: {
      A: { why: "Claims mean speed doubles from 300 K to 310 K — √310/300 ≈ 1.0165, only ~1.7%.", counter: "Collision frequency rises slightly; the exponential rise in molecules exceeding Eₐ drives the ~2× rate change." },
      B: { why: "Says every collision succeeds — steric and Eₐ requirements still reject most collisions.", counter: "Only collisions with sufficient energy and suitable orientation react; that high-energy tail grows sharply with T." },
      D: { why: "Sets ΔH = 0 on warming; reaction enthalpy changes negligibly over 10 K.", counter: "Temperature changes kinetic distribution, not the reactant–product enthalpy gap into zero." },
    },
    rule: "Small ΔT strongly increases the high-energy Boltzmann fraction exp(−Eₐ/RT), not mean speed (∝√T).",
  },
  "chem-c07-08": {
    trapPerOption: {
      A: { why: "Reads exponents directly from overall balanced coefficients — valid only if the whole reaction is one elementary step.", counter: "NO₂ + F₂ → NO₂F is 2:1 stoichiometrically yet rate = k[NO₂][F₂]; measure or derive from mechanism." },
      B: { why: "Assigns fractional molecularity to an overall reaction; molecularity counts discrete colliding particles in one step.", counter: "Fractional orders arise from multi-step mechanisms (e.g. pre-equilibria/radicals), never half a molecule colliding." },
      C: { why: "Rules out zero-order solution kinetics — saturated surface/enzyme or constant-catalyst conditions give zero order routinely.", counter: "Zero order simply means rate is independent of that reactant's concentration over the studied range." },
    },
    rule: "Order is experimental (any real number for overall rate law); molecularity is an integer count for ONE elementary step.",
  },
  "chem-c07-09": {
    trapPerOption: {
      A: { why: "Assumes faster reaction creates more CO₂ even though both samples have equal CaCO₃ mass and excess HCl.", counter: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂: equal CaCO₃ moles give equal final CO₂ moles once complete." },
      C: { why: "Thinks faster powder is consumed before producing full gas, giving less CO₂.", counter: "Faster rate shortens completion time; final plateau depends on limiting CaCO₃ moles, which are equal." },
      D: { why: "Keeps rate equal and halves yield with no stoichiometric basis.", counter: "Grinding increases contact area (faster slope) while conserving CaCO₃ mass (same plateau)." },
    },
    rule: "Surface area changes heterogeneous rate; limiting-reagent amount (with acid in excess) fixes total gas yield.",
  },
  "chem-c07-10": {
    trapPerOption: {
      A: { why: "Uses 2 NO₂ in the slow step, predicting rate = k[NO₂]² with no [F₂] dependence.", counter: "Experiment is first order in BOTH NO₂ and F₂, so one of each must enter the rate-limiting transition state." },
      B: { why: "Fast dimerisation K = [N₂O₄]/[NO₂]² followed by slow N₂O₄ + F₂ gives kK[NO₂]²[F₂], second order in NO₂.", counter: "Pre-equilibrium squares [NO₂]; observed order in NO₂ is one, ruling this out." },
      D: { why: "Writes unimolecular F₂ homolysis as second order in [F₂] and omits NO₂ entirely.", counter: "Unimolecular cleavage would be first order in F₂ and zero in NO₂, contradicting k[NO₂][F₂]." },
    },
    rule: "Rate law of a multi-step mechanism (without fast pre-equilibrium) is set by reactants in its slow step; steps sum to overall.",
  },
  "chem-c07-11": {
    trapPerOption: {
      A: { why: "Reads peak height 150 kJ·mol⁻¹ above zero instead of above reactants at +40.", counter: "Barrier starts at reactant level: 150 − 40 = 110 kJ·mol⁻¹." },
      B: { why: "Gets forward Eₐ = 110 right but flips ΔH sign by subtracting products from reactants.", counter: "Products (+10) lie below reactants (+40): ΔH = 10 − 40 = −30 kJ·mol⁻¹ (exothermic)." },
      C: { why: "Uses reverse barrier 150 − 10 = 140 kJ·mol⁻¹ for the forward direction.", counter: "Forward climb starts at +40 (110 kJ); 140 kJ is the climb back from products." },
    },
    rule: "Eₐ(fwd) = E(TS) − E(reactants); Eₐ(rev) = E(TS) − E(products); ΔH = E(products) − E(reactants).",
  },
  "chem-c07-12": {
    trapPerOption: {
      B: { why: "Equates NH₃ formation rate directly to H₂ disappearance rate, ignoring 3 : 2 stoichiometry.", counter: "Three H₂ consumed make two NH₃: (2/3) × 0.60 = 0.40 M·s⁻¹." },
      C: { why: "Inverts the ratio to 3/2 × 0.60 = 0.90 M·s⁻¹.", counter: "Fewer NH₃ molecules form than H₂ molecules consumed (2 per 3), so NH₃ rate is smaller, not larger." },
      D: { why: "Gives N₂ disappearance rate (1/3 × 0.60 = 0.20 M·s⁻¹) instead of NH₃ appearance.", counter: "N₂ coefficient is 1 and NH₃ coefficient is 2: NH₃ forms twice as fast as N₂ disappears = 0.40 M·s⁻¹." },
    },
    rule: "Normalise rates by stoichiometric coefficients: rate = −d[N₂]/dt = −(1/3)d[H₂]/dt = +(1/2)d[NH₃]/dt.",
  },
  "chem-c17-01": {
    trapPerOption: {
      B: { why: "Counts four single-bond domains (sp³ tetrahedral) and reverses polarity to nucleophilic carbon.", counter: "One σ + one π to O plus two other σ bonds = three electron domains → sp²; carbon carries δ⁺." },
      C: { why: "Applies alkyne sp linear geometry to a double-bonded C=O group.", counter: "sp needs two σ domains (triple bond/diyne); carbonyl has three σ domains and ~120° angles." },
      D: { why: "Calls C=O non-polar and sends electrophiles to carbon rather than nucleophiles.", counter: "Oxygen is much more electronegative: π density shifts toward O, making carbon electrophilic (Lewis bases/CN⁻/H⁻ attack C)." },
    },
    rule: "Carbonyl C is sp² trigonal planar; O electronegativity polarises Cδ⁺=Oδ⁻ so nucleophiles attack C.",
  },
  "chem-c17-02": {
    trapPerOption: {
      A: { why: "Invents O–H hydrogen bonding in neutral propanone, which has no O–H bond.", counter: "Propanone can only accept H-bonds at O; CCl₃'s strong −I effect is what activates chloral toward water addition." },
      B: { why: "Claims three bulky Cl atoms take less space than H — van der Waals radius of Cl (~1.75 Å) far exceeds H (~1.20 Å).", counter: "Chloral is electronically activated despite halogen size; steric relief is not the driving factor." },
      D: { why: "Keeps carbon sp-hybridised after hydration — addition converts sp² carbonyl C to sp³ tetrahedral diol.", counter: "CCl₃ destabilises neutral C=O electrostatically so sp³ C(OH)₂ formation is unusually favourable; neither state is sp." },
    },
    rule: "Electron withdrawal (−I, e.g. CCl₃) enhances carbonyl hydration/addition; +I alkyl donation and sterics disfavour it.",
  },
  "chem-c17-03": {
    trapPerOption: {
      A: { why: "Gives ketones both the selective aldehyde oxidation and exclusive condensation.", counter: "Propanone condenses with 2,4-DNPH but resists mild Tollens' oxidation; propanal gives both." },
      B: { why: "Denies 2,4-DNPH condensation and lets ketones reduce Ag⁺.", counter: "Both form C=N hydrazones losing H₂O; only the aldehyde oxidises to carboxylate while Ag⁺ → Ag mirror." },
      C: { why: "Makes Tollens' universal and 2,4-DNPH aldehyde-only — exactly backwards.", counter: "Use 2,4-DNPH first for C=O in both, then Tollens'/Fehling's to separate aldehyde from ketone." },
    },
    rule: "2,4-DNPH detects any aldehyde/ketone C=O (condensation); Tollens' Ag⁺ distinguishes easily oxidised aldehydes from ketones.",
  },
  "chem-c17-04": {
    trapPerOption: {
      A: { why: "Confuses Fehling's reduction of Cu²⁺ to Cu(I) oxide with complete reduction to Cu(0) metal.", counter: "Fehling's stops at insoluble red copper(I) oxide Cu₂O; metallic silver mirror belongs to Tollens'." },
      C: { why: "Names blue gelatinous Cu(OH)₂ formed on mixing NaOH with CuSO₄ before tartrate complexation/heating.", counter: "Tartrate keeps Cu²⁺ soluble in alkali; warming with aldehyde precipitates red Cu₂O, not blue hydroxide." },
      D: { why: "Picks blue crystalline CuSO₄·5H₂O reagent rather than the reduced precipitate.", counter: "Oxidation state drops +2 → +1; sulfate stays in solution while Cu₂O precipitates." },
    },
    rule: "Fehling's: blue complexed Cu(II) → brick-red Cu₂O while aldehyde → carboxylate in base.",
  },
  "chem-c17-05": {
    trapPerOption: {
      A: { why: "Assumes any five-carbon or symmetrical ketone works; pentan-3-one is C₂H₅–CO–C₂H₅ with no CH₃–CO–.", counter: "Methyl ketones tri-iodinate the CH₃ adjacent to C=O to –CI₃, then cleave off CHI₃; two ethyl groups cannot." },
      B: { why: "Thinks every alcohol gives iodoform; methanol has only one carbon and cannot form CH₃CO–.", counter: "Ethanol and CH₃CH(OH)R oxidise in situ to acetaldehyde/methyl ketones first; CH₃OH lacks the C2 methyl ketone skeleton." },
      D: { why: "Selects an aromatic aldehyde Ar–CHO lacking CH₃CO– or CH₃CH(OH)–.", counter: "Benzaldehyde gives Tollens'/oxidation tests but no α-methyl tri-iodination to CHI₃." },
    },
    rule: "Iodoform (I₂/OH⁻) is positive for CH₃CO–, CH₃CH(OH)–, ethanal and ethanol; negative without that methyl-carbinol/ketone unit.",
  },
  "chem-c17-06": {
    trapPerOption: {
      A: { why: "Refluxing with excess dichromate keeps ethanal in hot aqueous oxidant, carrying it to ethanoic acid.", counter: "Reflux + excess oxidant is the recipe for carboxylic acid; distil ethanal out at 21 °C as it forms." },
      B: { why: "Adds concentrated NaOH, destroying the acidic dichromate medium needed for alcohol oxidation.", counter: "Acidified Cr₂O₇²⁻ supplies the oxidising conditions; strong base neither generates nor preserves ethanal from ethanol here." },
      C: { why: "Substitutes reducing agent NaBH₄, which reduces carbonyls to alcohols rather than oxidising ethanol.", counter: "Oxidation needs Cr(VI) (orange → green Cr³⁺); NaBH₄ goes the opposite direction." },
    },
    rule: "Primary alcohol → aldehyde: controlled acidified dichromate + immediate distillation of low-b.p. aldehyde; reflux/excess → acid.",
  },
  "chem-c17-07": {
    trapPerOption: {
      B: { why: "Replaces HCN addition with oxidation to acetic acid and calls H substitution.", counter: "CN⁻ attacks C, protonation puts OH on that carbon and keeps CN attached: CH₃CH(OH)CN." },
      C: { why: "Gives the amine CH₃CH₂NH₂, which requires reduction of a nitrile/imine, not HCN/KCN alone.", counter: "Nitrile N stays triple-bonded to C in the cyanohydrin unless a separate reduction step is applied." },
      D: { why: "Claims ethanal dimerises to acetone (C₃) conserving neither carbon count nor functionality.", counter: "Two C₂ ethanals plus HCN do not form C₃H₆O; cyanohydrin is C₃H₅NO from one ethanal + HCN." },
    },
    rule: "HCN/CN⁻ adds across C=O to give cyanohydrin RCH(OH)CN; planar carbonyl + achiral conditions → racemate when new stereocentre forms.",
  },
  "chem-c17-08": {
    trapPerOption: {
      A: { why: "Moves –OH to a terminal carbon as though butan-2-one were butanal.", counter: "Reduction happens at C2 where C=O already sits: CH₃COCH₂CH₃ → CH₃CH(OH)CH₂CH₃." },
      C: { why: "Reduces all the way to alkane (C=O → CH₂), which needs Clemmensen or Wolff–Kishner.", counter: "NaBH₄ delivers hydride to C and protonation gives C–OH, keeping the oxygen." },
      D: { why: "Oxidises the ketone to butanoic acid instead of reducing it.", counter: "Ketones resist mild oxidation and NaBH₄ is a hydride donor (reductant), yielding alcohol." },
    },
    rule: "NaBH₄ reduces aldehydes → 1° alcohols and ketones → 2° alcohols without removing carbonyl carbon.",
  },
  "chem-c17-09": {
    trapPerOption: {
      A: { why: "Clemmensen is the right transformation but strongly ACIDIC (conc HCl), harming acid-sensitive substrates.", counter: "Match both transformation AND medium: basic deoxygenation = hydrazine then hot KOH." },
      B: { why: "NaBH₄ stops at the secondary alcohol pentan-2-ol, retaining oxygen.", counter: "Alcohol ≠ alkane: C=O → CH(OH) with borohydride versus C=O → CH₂ with Wolff–Kishner." },
      C: { why: "Tollens' is a mild oxidant for aldehydes (Ag mirror), not a ketone deoxygenation reagent.", counter: "Oxidation adds O/changes oxidation state upward; here C=O must lose O entirely under base." },
    },
    rule: "Deoxygenate C=O → CH₂: Wolff–Kishner (NH₂NH₂, KOH, Δ) for base-compatible/acid-sensitive; Clemmensen (Zn(Hg), conc HCl) for acid-compatible.",
  },
  "chem-c17-10": {
    trapPerOption: {
      B: { why: "Pairs C₂ ethanal and an anhydride from C₁ methanal without redox balance.", counter: "Two HCHO molecules redistribute H: one becomes CH₃OH (+2H), the other HCOO⁻Na⁺ (oxidised)." },
      C: { why: "3-Hydroxybutanal is the ethanal aldol product (C₄), requiring α-H enolate chemistry in dilute base.", counter: "Methanal has no α-carbon/α-H, so aldol enolate formation is impossible; concentrated base drives Cannizzaro." },
      D: { why: "Proposes acetone + water from formaldehyde, increasing carbon count without source.", counter: "Cannizzaro is intermolecular hydride transfer between two identical non-enolisable aldehydes." },
    },
    rule: "Concentrated OH⁻ + aldehyde lacking α-H → Cannizzaro: one molecule reduced to alcohol, one oxidised to carboxylate.",
  },
  "chem-c17-11": {
    trapPerOption: {
      A: { why: "States ethanal lacks α-hydrogens — its CH₃ group directly bonded to C=O supplies three of them.", counter: "Carbons adjacent to C=O are α-carbons; ethanal's α-CH₃ is weakly acidic (~pKa 17–20) toward dilute OH⁻." },
      C: { why: "Links aldol addition to inability to oxidise; ethanal is readily oxidised.", counter: "Aldol is C–C bond formation via enolate + carbonyl electrophile, unrelated to redox resistance." },
      D: { why: "Places a methyl directly on oxygen (an ether/ester), whereas ethanal is CH₃–CHO with CH₃ on carbon.", counter: "The α-methyl is bonded to carbonyl carbon, enabling C-deprotonation to CH₂=CHO⁻." },
    },
    rule: "Self-aldol needs an α-C–H to form an enolate nucleophile; HCHO (and PhCHO) lack α-H.",
  },
  "chem-c17-12": {
    trapPerOption: {
      A: { why: "Numbers from the hydrocarbon end instead of giving –CHO carbon C1.", counter: "Start at CHO as C1: C2 is CH₂, C3 carries CH₃ → 3-methylbutanal." },
      B: { why: "Counts the methyl branch as C5 of an unbranched pentanal chain.", counter: "Longest chain containing –CHO has four carbons; the branch is a substituent, not a straight five-carbon chain." },
      D: { why: "Reads –CHO as an alcohol –CH₂OH instead of an aldehyde suffix -al.", counter: "Terminal –CHO has one H on carbonyl C → aldehyde (butanal), not butan-1-ol." },
    },
    rule: "–CHO carbon is always C1; choose longest chain through CHO (butanal) and locate substituent (3-methyl).",
  },
  "chem-c19-01": {
    trapPerOption: {
      A: { why: "Picks saturated 1,2-dichloroethane with two Cl atoms and no C=C to open by addition.", counter: "Count atoms in –CH₂–CHCl–: C₂H₃Cl = CH₂=CHCl, not C₂H₄Cl₂." },
      C: { why: "Chloroethane is saturated (C₂H₅Cl) with an extra H₂ and no π bond.", counter: "Remove two Cl? No — addition keeps all monomer atoms: chloroethene C₂H₃Cl matches the repeat unit." },
      D: { why: "Tetrafluoroethene CF₂=CF₂ gives PTFE –[CF₂–CF₂]ₙ–, containing F and no Cl/H.", counter: "Read the substituent on the repeat unit: –CHCl– means one Cl and one H on C2 → chloroethene." },
    },
    rule: "PVC = addition homopolymer of vinyl chloride CH₂=CHCl; repeat unit –CH₂–CHCl– preserves monomer atoms.",
  },
  "chem-c19-02": {
    trapPerOption: {
      A: { why: "Suggests vinyl monomers losing HCl — addition monomers like ethene/vinyl chloride polymerise without small-molecule loss.", counter: "Nylon's –CO–NH– links require diacid + diamine condensation, each releasing H₂O." },
      B: { why: "Uses a single amino acid (glycine, 2C), which would give a polyglycine-type chain, not alternating 6C/6C units.", counter: "The two '6's count carbons in EACH difunctional monomer: HOOC–(CH₂)₄–COOH and H₂N–(CH₂)₆–NH₂." },
      C: { why: "Gives terylene/PET monomers and ester links instead of nylon's amide links.", counter: "Ester = –COO– (diol + diacid); nylon needs –NH₂ + –COOH → –CONH–." },
    },
    rule: "Nylon-6,6 = adipic acid (6C diacid) + hexamethylenediamine (6C diamine) → polyamide + H₂O.",
  },
  "chem-c19-03": {
    trapPerOption: {
      B: { why: "Amide links belong to nylon/proteins, requiring nitrogen-containing diamine or amino-acid monomers.", counter: "Ethane-1,2-diol supplies –OH, not –NH₂, so condensation yields –CO–O– ester links." },
      C: { why: "Invokes glucose glycosidic links even though neither monomer is a sugar.", counter: "PET backbone alternates terephthaloyl –CO–C₆H₄–CO– and –O–CH₂CH₂–O– ester units." },
      D: { why: "Disulfide bridges form by oxidation of thiols (–SH), absent from both monomers.", counter: "No sulfur is present; carboxyl + hydroxyl condense to ester." },
    },
    rule: "Diacid + diol → polyester (–COO–) + H₂O; diacid + diamine → polyamide (–CONH–).",
  },
  "chem-c19-04": {
    trapPerOption: {
      A: { why: "Nylon-6,6 combines two monomers by condensation (water lost), so it is neither homopolymer nor addition.", counter: "PTFE uses only CF₂=CF₂ across C=C with zero by-product." },
      B: { why: "SBR copolymerises styrene AND butadiene — addition, yes, but a copolymer of two monomers.", counter: "Homopolymer requires a single monomer species: CF₂=CF₂ alone." },
      D: { why: "PET is a two-monomer condensation copolymer eliminating water/methanol.", counter: "Look for one unsaturated monomer only: –[CF₂–CF₂]ₙ– from CF₂=CF₂." },
    },
    rule: "Addition homopolymer = one C=C monomer, no small molecule lost (PTFE, PE, PP, PS, PVC); SBR adds two monomers; nylon/PET condense.",
  },
  "chem-c19-05": {
    trapPerOption: {
      A: { why: "Phosphodiester bonds join nucleotides in nucleic acids, not amino acids.", counter: "Amino acids contain carboxyl + amino groups, forming amide peptide links." },
      B: { why: "Glycerol esters form triacylglycerol fats, not polypeptides.", counter: "Protein monomers are α-amino acids; glycerol/fatty acids are lipid components." },
      C: { why: "Treats backbone covalent links as hydrogen bonds — H-bonds break on denaturation while sequence survives.", counter: "Primary structure is covalent –CO–NH– bonds; C=O···H–N H-bonds organise secondary structure." },
    },
    rule: "Peptide backbone = covalent amide –CO–NH– between α-COOH and α-NH₂ + H₂O; H-bonds stabilise folding, not primary chain.",
  },
  "chem-c19-06": {
    trapPerOption: {
      B: { why: "Peptide hydrolysis destroys primary structure rather than holding helices/sheets together.", counter: "Secondary folding keeps peptide bonds intact; periodic backbone H-bonds stabilise the geometry." },
      C: { why: "Proteins lack phosphate backbones; free side-chain salt bridges contribute to tertiary, not regular α/β H-bond ladders.", counter: "Carbonyl O of residue i hydrogen-bonds to amide N–H (e.g. i+4 in α-helix)." },
      D: { why: "Proteins contain no metallic bonds along their covalent chains.", counter: "Polypeptide backbone is covalent C–N–C repeated with directional C=O···H–N hydrogen bonds." },
    },
    rule: "Secondary structure (α-helix, β-sheet) = regular backbone C=O···H–N hydrogen bonding.",
  },
  "chem-c19-07": {
    trapPerOption: {
      A: { why: "Complete peptide hydrolysis to free amino acids requires strong acid/base hydrolysis or proteases, not brief boiling of enzyme solution.", counter: "Primary sequence persists after heat denaturation (which is why refolding is sometimes possible)." },
      C: { why: "Claims amino acids turn into lipids on heating — no such biochemical conversion occurs.", counter: "Heat perturbs weak interactions and solvation shell; elemental/amino-acid composition remains polypeptide." },
      D: { why: "Says nitrogen atoms are stripped from amide links during denaturation.", counter: "Loss of activity tracks active-site unfolding, not chemical destruction of backbone N." },
    },
    rule: "Denaturation unfolds secondary/tertiary (and quaternary) non-covalent/disulfide organisation without cleaving primary peptide sequence.",
  },
  "chem-c19-08": {
    trapPerOption: {
      A: { why: "Swaps both: haemoglobin is compact globular O₂ carrier; collagen forms fibrous triple-helical ropes.", counter: "Shape follows job: transport/catalysis → globular; tensile support → fibrous." },
      B: { why: "Calls keratin an enzyme and myosin an oligosaccharide (myosin is fibrous motor protein).", counter: "Keratin is structural fibrous; haemoglobin is the textbook globular protein." },
      D: { why: "Labels natural collagen synthetic and insulin (peptide hormone) a polyester.", counter: "Both are natural proteins; match keratin → fibrous and haemoglobin → globular." },
    },
    rule: "Fibrous = elongated structural (keratin, collagen, myosin/fibrinogen-class examples); globular = compact functional (haemoglobin, enzymes, insulin).",
  },
  "chem-c19-09": {
    trapPerOption: {
      B: { why: "Enzymes cannot raise K_eq; ΔG° between substrate and product is unchanged.", counter: "Selectivity comes from binding/catalytic geometry in the active site lowering ΔG‡ for urea." },
      C: { why: "Urea stays molecular throughout hydrolysis to NH₃/CO₂ (or carbamate) — it is not converted to an element first.", counter: "Elements are conserved; specific acid/base and H-bonding side chains polarise urea's carbonyl." },
      D: { why: "Random amide cleavage would destroy acetamide too and abolish selectivity.", counter: "Non-random orientation at the active site explains why urea reacts and acetamide does not." },
    },
    rule: "Active-site complementarity + transition-state stabilisation explains enzyme specificity and rate enhancement without changing Keq.",
  },
  "chem-c19-10": {
    trapPerOption: {
      A: { why: "Cellulose is poly-D-glucose, not fructose; sucrose contains glucose + fructose.", counter: "Both use glucose; anomeric configuration (α vs β) changes shape and enzyme recognition." },
      C: { why: "Reverses macromolecular classes: both starch and cellulose are polysaccharides.", counter: "Check monomer + linkage: α-D-glucose polymer vs β-D-glucose polymer." },
      D: { why: "Cellulose is natural condensation β-1,4-glucan from glucose, never polyethene.", counter: "Repeat unit retains anhydroglucose rings joined through O, not –CH₂–CH₂–." },
    },
    rule: "Starch/glycogen α-linkages fit human amylases; cellulose β-1,4 chains H-bond into fibres needing cellulase.",
  },
  "chem-c19-11": {
    trapPerOption: {
      A: { why: "Peptide bonds join amino acids; purines/pyrimidines pair via H-bonds rather than forming backbone peptide links.", counter: "Phosphate bridges C3′–O of one sugar and C5′–O of the next." },
      B: { why: "Glycerol–fatty-acid esters describe triacylglycerols, not DNA.", counter: "DNA monomers are deoxyribonucleotides (sugar + phosphate + base)." },
      D: { why: "Thymine has no sulfur and forms no disulfide bridges.", counter: "Covalent strand continuity is sugar–phosphate phosphodiester bonding; A–T pairs by two H-bonds." },
    },
    rule: "Nucleic-acid backbone = repeating sugar–phosphate with 3′→5′ phosphodiester links; bases carry sequence.",
  },
  "chem-c19-12": {
    trapPerOption: {
      A: { why: "Water loss per link characterises condensation, not ethene addition.", counter: "n CH₂=CH₂ → –[CH₂–CH₂]ₙ– has formula (C₂H₄)ₙ: nothing is eliminated." },
      B: { why: "Two functional monomers are needed for A–A + B–B condensation; ethene is a single alkene monomer.", counter: "One π bond opens to form two σ links to neighbours." },
      C: { why: "Ethene is unsaturated and forms carbon–carbon chains, not esters from alkanes.", counter: "Repeat unit –CH₂–CH₂– is saturated after polymerisation while retaining C:H = 1:2." },
    },
    rule: "Addition across C=C incorporates 100% of monomer atoms into repeat unit; condensation expels H₂O/HCl/etc.",
  },
  "chem-c20-01": {
    trapPerOption: {
      A: { why: "Sulfonate mainly confers water solubility; dismissing conjugated –N=N– removes the visible chromogen.", counter: "Extended Ar–N=N–Ar π system absorbs in the visible; –SO₃Na aids solubility/substantivity rather than replacing chromophore." },
      B: { why: "Isolated σ C–C bonds absorb far-UV, not visible colour.", counter: "Visible colour needs lower-gap delocalised π/n→π* transitions such as azo + aromatic conjugation." },
      D: { why: "Azo dyes are organic chromophores; metal ions may mordant some dyes but are not the only colour source.", counter: "Metal-free azo dyes are intensely coloured because of conjugated –N=N– plus auxochromes." },
    },
    rule: "Chromophore = conjugated unsaturated group absorbing visible light (–N=N–); auxochrome (–OH, –NH₂, –NR₂) modifies λ_max/intensity and fibre affinity.",
  },
  "chem-c20-02": {
    trapPerOption: {
      B: { why: "Aniline reacts readily with nitrous acid at ice-bath temperature; warming is not required for diazotisation.", counter: "The temperature cap protects the PRODUCT diazonium ion from losing N₂ to give phenol." },
      C: { why: "Phenol melts ~41 °C, but coupling is run in aqueous alkaline solution as soluble phenoxide, not frozen solid phenol.", counter: "Cold matters during diazotisation to stabilise C₆H₅N₂⁺ before electrophilic aromatic substitution." },
      D: { why: "Cooling does not strip N₂ off — warming/hydrolysis is what evolves N₂ gas.", counter: "Retaining –N₂⁺ until coupling builds Ar–N=N–Ar′; premature N₂ loss destroys the azo link." },
    },
    rule: "Diazotise ArNH₂ with NaNO₂/HCl at 0–5 °C to preserve ArN₂⁺, then couple with activated Ar–H (phenoxide/naphthol/amine).",
  },
  "chem-c20-03": {
    trapPerOption: {
      A: { why: "Reversible softening describes thermoplastic PE/PVC, not cured phenolic bakelite.", counter: "Cross-links prevent chain flow past one another on reheating." },
      C: { why: "Linear unbranched dispersion-held chains would soften like PE — the opposite of bakelite.", counter: "Phenol–formaldehyde methylene bridges connect many chains into one network." },
      D: { why: "Bakelite is an insoluble cross-linked phenolic solid, not hot-water-soluble.", counter: "3D covalent networking gives solvent/heat resistance needed for switch housings." },
    },
    rule: "Thermoplastics = linear/branched chains (re-softenable); thermosets = 3D covalent cross-links (do not remelt; degrade/char).",
  },
  "chem-c20-04": {
    trapPerOption: {
      A: { why: "Hardener is a reactive co-monomer, not an evaporating solvent.", counter: "Amine N–H adds across the epoxide ring, becoming chemically built into the network." },
      B: { why: "Curing converts liquid resin to solid network, not volatile gases (bubbles would weaken the joint).", counter: "Ring-opening polyaddition incorporates both parts with minimal volatiles." },
      C: { why: "Pigments are optional fillers; hardener without epoxide reaction would not cure structural strength.", counter: "Cross-link density and polar –OH/amine interactions create cohesive and interfacial strength." },
    },
    rule: "Epoxy + multifunctional amine hardener ring-opens epoxides → covalent 3D thermoset with strong polar adhesion.",
  },
  "chem-c20-05": {
    trapPerOption: {
      B: { why: "Divides by two twice or counts only one nitrogen atom (14/60 = 23.3%).", counter: "Formula has TWO –NH₂ groups: 28/60 × 100 = 46.7%." },
      C: { why: "35% N corresponds roughly to ammonium nitrate (28/80 = 35%), not urea.", counter: "Use molar mass 12 + 16 + 2(14 + 2) = 60 g·mol⁻¹ for urea." },
      D: { why: "82.4% N belongs to liquid anhydrous ammonia (14/17 = 82.4%), not solid urea.", counter: "Include C and O mass in CO(NH₂)₂: denominator is 60, not 34." },
    },
    rule: "Urea CO(NH₂)₂: M = 60, two N = 28 → 46.7% N; made from 2NH₃ + CO₂ via ammonium carbamate dehydration.",
  },
  "chem-c20-06": {
    trapPerOption: {
      A: { why: "Gypsum is chemically active in aluminate hydration (ettringite formation), not an inert white colourant.", counter: "A few % CaSO₄·2H₂O changes setting kinetics measurably." },
      C: { why: "Cement chemistry is oxide/silicate hydration; metallic Ca is never formed in a kiln/clinker grind.", counter: "Sulfate from gypsum moderates aluminate reaction with water." },
      D: { why: "Retarding early set is not permanent prevention of hardening — C₃S/C₂S hydration still gains strength over hours–weeks.", counter: "Workability window first, normal strength gain afterward." },
    },
    rule: "Gypsum in Portland cement controls C₃A early hydration to prevent flash set while silicates later develop strength.",
  },
  "chem-c20-07": {
    trapPerOption: {
      A: { why: "Elemental Si + Cl₂ gives chlorosilanes, not oxide window glass.", counter: "Glass network is silicate based on silica sand plus alkali/alkaline-earth carbonates." },
      B: { why: "Polyethene and sulfur burn/decompose in a glass furnace rather than forming silicate network.", counter: "Look for SiO₂, Na₂CO₃ and CaCO₃ in classic soda-lime manufacture." },
      D: { why: "Cryolite + bauxite belong to aluminium metallurgy (Hall–Héroult), not window glass.", counter: "Soda ash lowers melting/working T; limestone prevents water-soluble soda glass." },
    },
    rule: "Soda-lime glass batch: SiO₂ network former + Na₂CO₃ flux + CaCO₃ stabiliser, releasing CO₂.",
  },
  "chem-c20-08": {
    trapPerOption: {
      A: { why: "LAS has a strongly hydrophilic sulfonate head plus hydrophobic alkylaryl tail.", counter: "Amphiphilic structure remains; difference is Ca/Mg salt solubility of the head group." },
      B: { why: "Hard water by definition contains Ca²⁺/Mg²⁺ unless softened.", counter: "Detergent works despite those ions because its Ca/Mg salts do not drop out like soap curd." },
      C: { why: "Soaps ionise well in pure soft water as RCOO⁻Na⁺/K⁺.", counter: "Failure is precipitation with hardness ions, not lack of initial ionisation." },
    },
    rule: "Hard-water Ca²⁺/Mg²⁺ precipitate RCOO⁻ soaps as scum but keep sulfonate/sulfate-ester detergent salts dispersed; linear tails biodegrade better.",
  },
  "chem-c20-09": {
    trapPerOption: {
      A: { why: "Cellulose is a polysaccharide and nylon needs diacid/diamine or lactam chemistry, not naphtha steam cracking.", counter: "Cracking makes C₂/C₃ alkenes from saturated hydrocarbon feed." },
      C: { why: "Nitrogen for NH₃/urea comes from air separation/secondary reforming, not carbon-only naphtha cracking.", counter: "Hydrocarbon cracking supplies C=C monomers, not N₂." },
      D: { why: "Dyes and cement are separate industries; cracking makes light olefins and aromatics/fuel fractions.", counter: "Ethene → polyethene is the direct polymer-feedstock link." },
    },
    rule: "Steam cracking breaks larger hydrocarbons into ethene/propene/etc. — core monomers for PE, PP, PVC, styrene, glycols.",
  },
  "chem-c20-10": {
    trapPerOption: {
      A: { why: "Dense covalent cross-linking would make PVC MORE rigid/thermoset, not flexible.", counter: "Plasticiser acts between chains rather than locking them together." },
      B: { why: "Dechlorinating PVC would alter chemical identity and stability; flexible PVC still has –CHCl– units.", counter: "Physical solvation of chains, not stripping Cl, softens the compound." },
      D: { why: "Higher crystallinity generally stiffens/embrittles rather than flexibilises.", counter: "Separating chains lowers cohesive packing so segments move at lower T." },
    },
    rule: "Plasticisers lower Tg/stiffness by increasing free volume and weakening chain–chain attractions without changing repeat-unit chemistry.",
  },
  "chem-c20-11": {
    trapPerOption: {
      A: { why: "Polyisoprene is a hydrocarbon rubber, not a starch/glucose polymer.", counter: "Sulfur links hydrocarbon chains covalently at unsaturation/allylic sites." },
      B: { why: "Double bonds are not converted into ester links (no –COOH/–OH esterification).", counter: "Sulfur bridges restrict viscous chain slip while allowing segmental extension." },
      C: { why: "An unreactive water film would wash off and cannot raise elastic modulus or heat resistance.", counter: "Permanent cross-links store entropic elastic recoil after stretching." },
    },
    rule: "Vulcanisation forms controlled C–Sₓ–C bridges at allylic/double-bond sites of polyisoprene → elastic recovery, strength, less tack.",
  },
  "chem-c20-12": {
    trapPerOption: {
      B: { why: "Catalysts never change ΔH sign; N₂ + 3H₂ → 2NH₃ stays exothermic.", counter: "Fe speeds approach to equilibrium while condensation + recycling raises total conversion." },
      C: { why: "High pressure RAISES equilibrium NH₃ mole fraction (4 → 2 gas moles) and never stops reverse reaction completely.", counter: "Le Chatelier favours fewer gas moles under pressure; recycle handles the remaining equilibrium mixture." },
      D: { why: "Ammonia is liquefied by cooling/pressure, not precipitated as a solid by adding water (water dissolves NH₃).", counter: "Separate NH₃ by condensation and return dry unconverted synthesis gas to the converter." },
    },
    rule: "Haber loop: ~450 °C, ~200 atm, Fe catalyst; cool to condense NH₃ and recycle unreacted N₂ + H₂ for high overall conversion.",
  },
  "phy-p04-01": {
    trapPerOption: {
      B: { why: "Multiplies revolutions by π instead of 2π, counting half-turns.", counter: "One full turn spans 2π rad: 2.5 rev × 2π rad/rev = 5π rad." },
      C: { why: "Converts to degrees (2.5 × 360 = 900°) and attaches rad units without multiplying by π/180.", counter: "900° × (π/180°) = 5π rad; 900 rad would be ~143 revolutions." },
      D: { why: "Writes an angular-speed unit rad·s⁻¹ and drops π for a static displacement.", counter: "Displacement needs angle only: 2.5 × 2π = 5π rad; no per-second rate is given." },
    },
    rule: "Angle in radians: θ(rad) = revolutions × 2π; convert degrees × π/180 before using radian formulas.",
  },
  "phy-p04-02": {
    trapPerOption: {
      A: { why: "Stops at f = 15 Hz without converting revolutions per second into radians per second.", counter: "Each revolution is 2π rad, so ω = 2π × 15 = 30π rad·s⁻¹." },
      C: { why: "Multiplies 900 directly by π, forgetting to divide revolutions per minute by 60 s/min.", counter: "Convert minutes to seconds first: 900/60 = 15 rev·s⁻¹, then ×2π = 30π." },
      D: { why: "Divides by 15 or inverts the 60 s conversion and omits 2π.", counter: "More seconds than minutes means fewer revs per second: 15 rev/s → 30π rad/s." },
    },
    rule: "ω = 2πf with f = rev/min ÷ 60; keep π symbolic unless a decimal is requested.",
  },
  "phy-p04-03": {
    trapPerOption: {
      A: { why: "Divides ω by r (8.0 / 0.25 = 32) instead of multiplying.", counter: "Check units: m × s⁻¹ = m·s⁻¹ requires r × ω = 0.25 × 8.0 = 2.0 m·s⁻¹." },
      B: { why: "Computes r/ω = 0.25/8.0 = 0.031, inverting both quantities.", counter: "Larger ω at fixed r must raise rim speed: v = rω = 2.0 m·s⁻¹." },
      D: { why: "Adds r + ω = 8.25, combining quantities of different physical dimensions.", counter: "Never add metres to s⁻¹; multiply rω to get m·s⁻¹." },
    },
    rule: "Linear–angular link: v = rω (ω in rad·s⁻¹).",
  },
  "phy-p04-04": {
    trapPerOption: {
      A: { why: "Uses v/r = 8 as a forward tangential acceleration even though speed is constant.", counter: "Constant speed gives a_t = dv/dt = 0; inward a_c = v²/r = 16/0.5 = 32 m·s⁻²." },
      B: { why: "Confuses constant speed with constant velocity — direction changes continuously around the circle.", counter: "Velocity vector turns toward the centre, requiring inward acceleration v²/r = 32 m·s⁻²." },
      C: { why: "Gets 32 m·s⁻² right but points it radially outward ('centrifugal' in the inertial frame).", counter: "In the ground frame net acceleration is centripetal — toward the centre, bending the path inward." },
    },
    rule: "Uniform circular motion has zero tangential a_t but non-zero inward a_c = v²/r = rω².",
  },
  "phy-p04-05": {
    trapPerOption: {
      A: { why: "Points ω along radius in the rotation plane rather than along the axis.", counter: "Radial direction changes around the disc; ω is fixed along ±z." },
      C: { why: "Uses left-hand orientation or memorises clockwise instead of the stated counterclockwise sense.", counter: "CCW viewed from +z curls right fingers with thumb toward the viewer (+z); −z is clockwise." },
      D: { why: "Describes linear rim velocity v = ω × r, which is tangent, not the axial vector ω.", counter: "Separate ω (single axial vector for the rigid disc) from each point's tangential v." },
    },
    rule: "Angular velocity is axial: curl right-hand fingers with rotation; thumb gives ω along the axis (+z for CCW from above).",
  },
  "phy-p04-06": {
    trapPerOption: {
      A: { why: "Assumes outer point must spin faster angularly and then squares for v.", counter: "All points complete one turn together → same ω; doubling r doubles v and rω²." },
      B: { why: "Thinks larger circumference slows angular speed while keeping v equal or halved.", counter: "Rigid turntable does not shear: outer point covers 2× arc in the SAME period, so v is 2× at equal ω." },
      D: { why: "Holds v constant across radii and uses v²/r to halve a_c.", counter: "v is not constant on a rigid rotor — ω is; use v = rω and a_c = rω²." },
    },
    rule: "Rigid-body rotation: same ω everywhere; v = rω and a_c = rω² scale linearly with r at fixed ω.",
  },
  "phy-p04-07": {
    trapPerOption: {
      A: { why: "Reads radius 20 m as speed or omits μ_s = 0.50 under the square root.", counter: "√(0.50 × 10 × 20) = √100 = 10 m·s⁻¹; dropping μ_s would give √200 ≈ 14.1." },
      B: { why: "Divides by 2 an extra time or takes v = μ_s√(gr) = 0.5 × √200 ≈ 7 (or √(μgr)/2).", counter: "Set μmg = mv²/r: μ sits inside the root once: √100 = 10." },
      C: { why: "Computes μ_s g r = 100 without taking the square root.", counter: "v² = 100 m²·s⁻², so v = 10 m·s⁻¹." },
    },
    rule: "Flat curve: friction supplies mv²/r ≤ μ_s mg ⇒ v_max = √(μ_s g r), mass cancels.",
  },
  "phy-p04-08": {
    trapPerOption: {
      B: { why: "Divides final ω by time (25/5 = 5) instead of the CHANGE in ω.", counter: "Subtract initial 10 rad·s⁻¹ first: (25 − 10)/5 = 3.0 rad·s⁻²." },
      C: { why: "Adds initial and final rates (10 + 25)/5 = 7, confusing average ω with α.", counter: "Average ω = 17.5 rad·s⁻¹ finds angle; α uses ω_f − ω_i = 15 over 5 s." },
      D: { why: "Computes Δω = 15 rad·s⁻¹ without dividing by 5 s.", counter: "Acceleration is change per unit time: 15 / 5.0 = 3.0 rad·s⁻²." },
    },
    rule: "Constant α: α = Δω/Δt and θ = ((ω_i + ω_f)/2)t (rotational kinematics mirror linear).",
  },
  "phy-p04-09": {
    trapPerOption: {
      A: { why: "Swaps tangential and centripetal components.", counter: "α multiplies r once for a_t = 0.20 × 5 = 1.0; ω² multiplies r for a_c = 0.20 × 100 = 20 m·s⁻²." },
      B: { why: "Uses v = rω = 2.0 m·s⁻¹ as both accelerations or misses squaring ω.", counter: "v = 2.0 m·s⁻¹ is speed; a_c = v²/r = 4/0.2 = 20 and a_t = rα = 1.0 m·s⁻²." },
      D: { why: "Gets a_t = 1.0 right but sets a_c = v = 2.0 or uses rω without squaring ω.", counter: "Centripetal acceleration needs ω²: 0.20 × 10² = 20 m·s⁻²." },
    },
    rule: "Split rim acceleration: a_t = rα (from changing speed) and a_c = rω² = v²/r (inward).",
  },
  "phy-p04-10": {
    trapPerOption: {
      A: { why: "Computes rω = 0.10 × 100 = 10 m·s⁻¹ (rim speed) and calls it 1 g acceleration.", counter: "v = 10 m·s⁻¹; acceleration is v²/r = 100/0.10 = 1,000 m·s⁻² = 100 g." },
      B: { why: "Squares 100 only partially or uses r = 10 cm without converting to 0.10 m.", counter: "In SI: 0.10 × 10⁴ = 1.0 × 10³ m·s⁻²; divide by g = 10 → 100 g." },
      C: { why: "Uses diameter 0.20 m or wrong power of ten (0.50 × 10⁴).", counter: "Radius is 0.10 m and ω² = 10⁴ s⁻²: product is 1.0 × 10³ m·s⁻²." },
    },
    rule: "Centrifuge inward acceleration a_c = rω²; convert cm to m before comparing with g.",
  },
  "phy-p04-11": {
    trapPerOption: {
      B: { why: "Multiplies 0.30 × 120 = 36 using degrees directly inside s = rθ.", counter: "Insert π/180: 0.30 × 120 × π/180 = 0.20π m." },
      C: { why: "Uses 240° or doubles the fraction (0.30 × 4π/3 = 0.40π).", counter: "120/180 = 2/3, so 0.30 × (2π/3) = 0.20π m." },
      D: { why: "Forgets both radius and degree conversion, writing 120π.", counter: "Radius scales arc length (×0.30) and degrees scale by π/180: 0.20π m." },
    },
    rule: "Arc s = rθ requires θ in radians: convert 120° = 2π/3 rad first.",
  },
  "phy-p04-12": {
    trapPerOption: {
      A: { why: "Assumes linear proportionality F ∝ ω (or F ∝ v forgetting v triples too).", counter: "F = mrω² → (3ω)² gives 9 mrω² = 9F." },
      C: { why: "Thinks fixed radius fixes tension regardless of spin rate.", counter: "Faster rotation needs greater inward force to bend the path at the same radius: ×9." },
      D: { why: "Applies inverse proportionality F ∝ 1/ω like F ∝ 1/r at fixed v.", counter: "Radius is fixed, not v; tripling ω raises F ninefold." },
    },
    rule: "At fixed m and r, F_c = mrω² ∝ ω² (or mv²/r with v = rω).",
  },
  "phy-p08-01": {
    trapPerOption: {
      B: { why: "Computes 2 × 2 × 2 = 8 (linear in 1/r) and flips sign after scaling magnitudes.", counter: "Halving r gives ÷(1/2)² = ×4, so ×16; + and − signs still attract." },
      C: { why: "Doubles twice to ×4 and ignores halving separation.", counter: "Distance enters squared: total factor = (2 × 2)/(0.5)² = 16." },
      D: { why: "Gets magnitude 16F right but thinks larger force means repulsion.", counter: "Sign of q₁q₂ stays negative → attractive along the line joining them." },
    },
    rule: "Coulomb F = k|q₁q₂|/r² scales by charge factors in numerator and inverse separation squared; sign sets attraction/repulsion.",
  },
  "phy-p08-02": {
    trapPerOption: {
      A: { why: "Magnitude is right (1.2 × 10⁻⁵ N) but uses positive-test-charge direction on a negative charge.", counter: "Flip direction for q < 0: east field pushes −3.0 nC west." },
      C: { why: "Divides |q| by E (3.0 nC / 4.0 kN·C⁻¹ = 7.5 × 10⁻¹³? or misplaces 10⁻⁷) instead of multiplying.", counter: "From E = F/q, F = qE = 3.0×10⁻⁹ × 4.0×10³ = 1.2×10⁻⁵ N." },
      D: { why: "Inverts powers of ten to O(10 N) — nano (10⁻⁹) times kilo (10³) is micro (10⁻⁶).", counter: "3 × 4 = 12 and 10⁻⁹⁺³ = 10⁻⁶ → 12 × 10⁻⁶ = 1.2 × 10⁻⁵ N." },
    },
    rule: "F = qE: magnitude |q|E, direction along E for q > 0 and opposite E for q < 0.",
  },
  "phy-p08-03": {
    trapPerOption: {
      A: { why: "Gives E the 1/r law and V the 1/r² law — swapped.", counter: "Integrating E = kQ/r² gives V = kQ/r: at 3r, E → E/9 and V → V/3." },
      B: { why: "Applies inverse-square to both field and potential.", counter: "Potential is work per unit charge ∫E·dr, so one power of r weaker: V/3." },
      D: { why: "Makes E grow linearly with distance while V shrinks as 1/r.", counter: "Field of an isolated point charge weakens outward as 1/r², never grows." },
    },
    rule: "Point charge: E = kQ/r² (vector, inverse square) while V = kQ/r (scalar, inverse first power).",
  },
  "phy-p08-04": {
    trapPerOption: {
      A: { why: "Stronger field means closer line spacing, never crossing.", counter: "Intersection would assign two tangent directions of E at one point; density |lines/area| shows strength." },
      B: { why: "Closed loops belong to magnetic field lines (or induced E from changing B), not conservative electrostatic E.", counter: "Electrostatic E has ∮E·dl = 0 and starts/ends on charges or infinity." },
      C: { why: "Reverses arrow convention — lines point away from + and toward −.", counter: "A positive test charge is repelled by + and attracted to −; arrows follow its force." },
    },
    rule: "Electrostatic lines: + → −, non-intersecting, tangent = E, ⊥ equipotentials; magnetostatic B loops close, static E does not.",
  },
  "phy-p08-05": {
    trapPerOption: {
      B: { why: "Applies a 1/r falloff appropriate to a line/potential, not an infinite plane.", counter: "At larger r more of the plane contributes off-axis components whose normal parts add to the same σ/(2ε₀)." },
      C: { why: "Applies point-charge 1/r² scaling to an infinite sheet.", counter: "Inverse square requires a localised/spherical source; pillbox flux 2EA = σA/ε₀ has no r." },
      D: { why: "Assumes field cuts off at one metre; ideal infinite sheet has no finite range.", counter: "Only finite-plate edge effects (not stated here) restore distance dependence far away." },
    },
    rule: "Infinite uniform non-conducting sheet: E = σ/(2ε₀) normal to sheet, independent of r (pillbox Gauss law).",
  },
  "phy-p08-06": {
    trapPerOption: {
      A: { why: "Cancels between and adds outside — reversed direction of one sheet's field.", counter: "Between left +σ and right −σ, both push a + test charge right: σ/2ε₀ + σ/2ε₀ = σ/ε₀; outside they oppose." },
      C: { why: "Uses single-sheet value σ/(2ε₀) everywhere instead of adding/cancelling by region.", counter: "Two sheets contribute in every region: same direction between → σ/ε₀; opposite outside → 0." },
      D: { why: "Points field from − to + between the sheets, against force on a positive test charge.", counter: "Positive sheet repels + rightward and negative sheet attracts + rightward → net + to −." },
    },
    rule: "Superpose two sheets: each gives σ/(2ε₀) away from + and toward −; add between (+ → −), cancel outside.",
  },
  "phy-p08-07": {
    trapPerOption: {
      A: { why: "Right magnitude 5.0 × 10⁻⁴ J but wrong sign: positive charge moving to higher V gains electric PE.", counter: "ΔV = +250 V and q > 0 give ΔU = +5.0 × 10⁻⁴ J; field does negative work against the move." },
      B: { why: "Multiplies q by V_B alone (2 µC × 350 V = 7.0 × 10⁻⁴ J), ignoring starting potential 100 V.", counter: "Only potential DIFFERENCE matters: 350 − 100 = 250 V → 5.0 × 10⁻⁴ J." },
      D: { why: "Treats microcoulombs as zero energy despite a 250 V potential rise.", counter: "µC × hundreds of volts = 10⁻⁶ × 10² = 10⁻⁴ J — finite and calculable." },
    },
    rule: "ΔU = q(V_B − V_A); W_field = −ΔU, W_ext(quasi-static) = +ΔU.",
  },
  "phy-p08-08": {
    trapPerOption: {
      A: { why: "Volume charge inside would drive an internal field by Gauss's law; equilibrium expels excess charge to the surface.", counter: "Interior Gaussian surfaces enclose zero net excess charge once carriers stop moving." },
      B: { why: "σ/ε₀ is the normal field JUST OUTSIDE the surface, not inside the metal.", counter: "Inside conductor E = 0; pillbox across surface bridges 0 inside to σ/ε₀ outside." },
      C: { why: "Persistent tangential E would keep driving surface charges until it cancelled.", counter: "Equilibrium means zero tangential E, so surface is equipotential and W = qΔV = 0 along it." },
    },
    rule: "Electrostatic conductor: E_metal = 0, tangential E_surface = 0, whole conductor equipotential, excess charge on surface.",
  },
  "phy-p08-09": {
    trapPerOption: {
      B: { why: "Holds E fixed while doubling d at fixed V and doubles U.", counter: "E = V/d must halve when V is clamped at 12 V and d doubles; C halves so U = ½CV² halves." },
      C: { why: "Uses isolated-plate intuition or inverts E = V/d.", counter: "Battery maintains V (not Q): doubling d halves E and halves C, reducing U by 2." },
      D: { why: "Gets E halving right but doubles U by using Q²/(2C) while treating Q as fixed.", counter: "Connected battery lets Q = CV halve; use U = ½CV² with fixed V → U halves." },
    },
    rule: "Battery-connected gap change: V fixed → E = V/d ∝ 1/d, C = ε₀A/d ∝ 1/d, U = ½CV² ∝ 1/d.",
  },
  "phy-p08-10": {
    trapPerOption: {
      A: { why: "Multiplies only two of the three factors (3 × 2 = 6), omitting either ε_r = 2 or halved d.", counter: "Area ×3, halving d ×2 and dielectric ×2 give 3 × 2 × 2 = 12 C₀." },
      C: { why: "Counts area ×3 and lets halved gap cancel dielectric ×2 incorrectly.", counter: "Smaller separation INCREASES C (d in denominator), so both gap and dielectric multiply upward: 12 C₀." },
      D: { why: "Divides by area factor or inverts d (2 × 2 / 3 = 4/3).", counter: "A sits in numerator and d in denominator: C/C₀ = ε_r(A/A₀)(d₀/d) = 12." },
    },
    rule: "Scale C = ε₀ε_r A/d multiplicatively: ×ε_r × (area factor) ÷ (gap factor).",
  },
  "phy-p08-11": {
    trapPerOption: {
      A: { why: "Treats V as fixed even though battery was disconnected, then writes U = ½CV² → 4U₀.", counter: "Without battery no charge flows: Q stays Q₀, so V drops κ-fold and U = Q²/(2C) drops κ-fold." },
      B: { why: "Drops Q to Q₀/4 while clamping V — charge on isolated plates has nowhere to go.", counter: "Free plate charge is trapped; induced dielectric bound charge reduces E and V = Q/C to V₀/κ." },
      D: { why: "Claims induced polarization creates 4× free charge on isolated plates.", counter: "Polarisation cancels part of internal E; Q_free stays Q₀ while C = κC₀ and V = V₀/κ." },
    },
    rule: "Disconnected capacitor conserves Q; inserting dielectric κ multiplies C by κ, divides V = Q/C by κ and U = Q²/(2C) by κ.",
  },
  "phy-p08-12": {
    trapPerOption: {
      A: { why: "Adds 6 + 3 = 9 µF (parallel rule) and multiplies by 12 V.", counter: "Series reciprocals add: 1/6 + 1/3 = 1/2 ⇒ C_eq = 2 µF and Q = 24 µC on each." },
      B: { why: "Gets C_eq = 2 µF right but charges it as if across 36 V (or uses 6 µF × 12 V = 72 µC).", counter: "The series PAIR sits across 12 V: Q = C_eq V = 2 µF × 12 V = 24 µC (8 V on 3 µF, 4 V on 6 µF)." },
      C: { why: "Averages 6 and 3 arithmetically to 4.5 µF, which exceeds the smaller capacitor — impossible in series.", counter: "Series C_eq must be below min(6, 3) = 3 µF: harmonic product/sum gives 18/9 = 2 µF." },
    },
    rule: "Series capacitors: 1/C_eq = Σ(1/C_i) with equal |Q| = C_eq V_total; parallel adds C and shares V.",
  },
  "phy-p08-13": {
    trapPerOption: {
      B: { why: "Gets τ = 6 s right but treats one time constant as complete charging.", counter: "Exponential approach reaches ~63% after 1τ, ~86% after 2τ, ~95% after 3τ — 100% only asymptotically." },
      C: { why: "Computes 1/τ = 1/6 s (or R/C) and swaps charging with 37% discharge.", counter: "Multiply R × C = 2 × 3 = 6 s; 1 − e⁻¹ ≈ 63% gained on charge, e⁻¹ ≈ 37% left on discharge." },
      D: { why: "Uses discharge curve e^(−t/τ) = 37% remaining for an initially UNCHARGED capacitor.", counter: "Charging starts at 0 and rises: q/Q₀ = 1 − e^(−t/τ) = 63% at τ." },
    },
    rule: "RC charging: τ = RC (MΩ × µF = s), q(τ) = Q₀(1 − e⁻¹) ≈ 63% of final.",
  },
  "phy-p08-14": {
    trapPerOption: {
      A: { why: "Charge cannot stay constant while current flows through R, nor does current rise as V_C falls.", counter: "Loop V_C = I R collapses together: falling V_C drives smaller |I| = V_C/R exponentially." },
      C: { why: "Assumes a fixed 1 s halving period independent of R and C.", counter: "Halving time is t₁/₂ = RC ln 2 — depends on both R and C." },
      D: { why: "Adds undamped LC-like sign reversals to a resistive-only discharge.", counter: "No inductor stores magnetic energy to overshoot zero; I keeps one decaying direction." },
    },
    rule: "Source-free RC discharge: q/C + R dq/dt = 0 → q, V_C and |I| all decay as e^(−t/RC).",
  },
  "phy-p08-15": {
    trapPerOption: {
      A: { why: "Uses exterior point-charge formulas inside r < R where a Gaussian sphere encloses zero charge.", counter: "Enclosed Q = 0 → E_in = 0; integrate E outside from ∞ only down to R for V = kQ/R." },
      B: { why: "Confuses zero FIELD with zero POTENTIAL — potential is relative to infinity and continuous across the shell.", counter: "Since E_in = −dV/dr = 0, V cannot drop from kQ/R at R to 0 just inside." },
      D: { why: "Reverses both: assigns surface field kQ/R² inside and zero potential.", counter: "Zero interior E means uniform non-zero V = kQ/R throughout cavity and shell." },
    },
    rule: "Charged spherical shell: E_in = 0 by symmetry/Gauss, so V_in is constant and equals surface V = kQ/R (not 0).",
  },
  "phy-p08-16": {
    trapPerOption: {
      A: { why: "Joule is energy (½CV²), not capacitance; metres is length.", counter: "Divide charge by voltage for farads, and divide F by plate length scale for ε₀." },
      B: { why: "V·C⁻¹ is inverse capacitance (elastance), and ε₀ = 8.85 × 10⁻¹² F·m⁻¹ is not dimensionless.", counter: "Relative permittivity ε_r = ε/ε₀ cancels units; ε₀ itself carries F·m⁻¹." },
      C: { why: "N·C⁻¹ is electric field E, and C·V⁻¹ is farad rather than permittivity per metre.", counter: "Match C → F = C·V⁻¹ and ε₀ → F·m⁻¹." },
    },
    rule: "1 F = 1 C·V⁻¹; C = ε₀A/d gives [ε₀] = F·m⁻¹ = C²·N⁻¹·m⁻²; only ε_r is dimensionless.",
  },
  "phy-p11-01": {
    trapPerOption: {
      A: { why: "Uses cos 0° = 1 (normal parallel to B) instead of the stated 60° tilt.", counter: "Tilt halves projected area: 0.40 × 0.050 × 0.5 = 0.010 Wb." },
      B: { why: "Uses sin 60° ≈ 0.866, i.e. angle measured from the plane instead of the normal.", counter: "Formula uses normal angle: cos 60° = 0.5 → 1.0 × 10⁻² Wb; sin applies if 60° were to the plane." },
      D: { why: "Thinks any angle with cos < 1 makes flux zero; zero needs cos 90° = 0.", counter: "At 60° normal still has component cos 60° = 1/2 along B, giving 10 mWb." },
    },
    rule: "Flux Φ = BA cos θ uses θ between B and surface NORMAL (cos 60° = 0.5).",
  },
  "phy-p11-02": {
    trapPerOption: {
      A: { why: "Divides single-turn ΔΦ/Δt = 4 mWb / 20 ms = 0.20 V and forgets N = 200 turns.", counter: "Flux linkage NΦ changes by 200 × 0.004 = 0.80 Wb-turns; ÷0.020 s = 40 V." },
      B: { why: "Loses a factor of 10 converting mWb or ms (0.080 / 0.020 = 4 V).", counter: "200 × 4.0 × 10⁻³ = 0.80 Wb; 0.80 / 0.020 = 40 V." },
      C: { why: "Uses N = 100 or halves ΔΦ = 4 mWb.", counter: "N = 200 and |1 − 5| = 4 mWb: 200 × 4 / 20 × (10⁻³/10⁻³) = 40 V." },
    },
    rule: "Average Faraday emf |ε| = N|ΔΦ|/Δt — multiply by turns N and convert mWb (10⁻³) and ms (10⁻³).",
  },
  "phy-p11-03": {
    trapPerOption: {
      B: { why: "Attracts the approaching magnet, which would pull it in faster and violate energy conservation.", counter: "Oppose the CHANGE (approach), not copy the magnet: near face = N, right-hand grip gives anticlockwise." },
      C: { why: "Assumes emf needs magnet to cross the loop plane; emf depends on changing flux, which starts as soon as B through loop grows.", counter: "Moving closer raises |B| and flux before entry, so current flows throughout approach." },
      D: { why: "Imports 50 Hz AC mains into a steady mechanical magnet push.", counter: "Induced current direction stays fixed while flux magnitude keeps increasing on approach." },
    },
    rule: "Approaching N-pole: oppose growing away-from-magnet flux → near loop face becomes N (repels) → anticlockwise seen from magnet.",
  },
  "phy-p11-04": {
    trapPerOption: {
      A: { why: "Charge conservation (Kirchhoff junction/continuity) does not set the minus sign in Faraday–Lenz.", counter: "If current aided motion, both speed and current would grow with no work input — energy conservation forbids that." },
      C: { why: "Interference explains superposed wave fringes, not why induced current opposes flux change.", counter: "Track work: F_drag × v = I²R in rail/magnet experiments." },
      D: { why: "Photon spin quantisation is unrelated to macroscopic induction sign.", counter: "Lenz's law follows directly from mechanical-to-electrical energy balance." },
    },
    rule: "Lenz's opposing sign enforces energy conservation: external agent does work against magnetic drag → electrical energy/heat.",
  },
  "phy-p11-05": {
    trapPerOption: {
      A: { why: "Equates large flux with large emf; at maximum |Φ| the coil momentarily sweeps parallel to B so dΦ/dt = 0.", counter: "Differentiate cos ωt: at peak cos, sin ωt = 0 → ε = 0." },
      B: { why: "Constant ω still gives sinusoidally varying flux angle, so emf alternates rather than staying constant.", counter: "ε(t) = NBAω sin ωt alternates every half-turn." },
      C: { why: "Zeroes emf at parallel plane, where sides move perpendicular to B and cut flux fastest.", counter: "At parallel plane Φ = 0 but |dΦ/dt| = BAω is maximum." },
    },
    rule: "Rotating coil: Φ = BA cos ωt ⇒ |ε| = NBAω|sin ωt| — ε peaks when Φ = 0 (plane ∥ B) and vanishes at peak |Φ| (plane ⊥ B).",
  },
  "phy-p11-06": {
    trapPerOption: {
      B: { why: "Drops a power of ten: 0.30 × 0.50 × 4.0 = 0.60 V, not 6.0 V.", counter: "Multiply stepwise: BL = 0.15 T·m, then × 4.0 m·s⁻¹ = 0.60 V." },
      C: { why: "Divides BL by v (0.15 / 4 ≈ 0.04) or inverts v/B.", counter: "Units T·m × m·s⁻¹ = (V·s·m⁻²)·m²·s⁻¹ = V require BL × v." },
      D: { why: "Adds B + L + v (3.4) or subtracts — dimensionally invalid.", counter: "Magnetic Lorentz balance qE = qvB with E = ε/L gives ε = BLv = 0.60 V." },
    },
    rule: "Motional emf for mutually perpendicular L, v, B: ε = BLv.",
  },
  "phy-p11-07": {
    trapPerOption: {
      A: { why: "Computes R-dependent current wrongly (BLv/R = 1.0/0.50 = 2.0 A, not 0.50 A).", counter: "ε = 0.80 × 0.25 × 5.0 = 1.0 V; divide by 0.50 Ω → 2.0 A, then I²R = 4 × 0.5 = 2.0 W." },
      C: { why: "Gets I = 2.0 A right but doubles dissipation to 4 W (uses εI? no: 1 V × 2 A = 2 W).", counter: "Check P = εI = 1.0 × 2.0 = 2.0 W = Fv = (0.80 × 2.0 × 0.25) × 5.0." },
      D: { why: "Divides by R² or misses R: I = 2.0 A gives 4 W only into 1 Ω.", counter: "I²R = (2.0)² × 0.50 = 2.0 W; current is 2.0 A." },
    },
    rule: "Sliding bar on rails: ε = BLv, I = ε/R, drag F = BIL opposite v, and P_mech = Fv = I²R.",
  },
  "phy-p11-08": {
    trapPerOption: {
      A: { why: "Aluminium is non-ferromagnetic and does not permanently magnetise/stick to poles.", counter: "Damping force exists only while flux through the moving disc changes, vanishing at rest." },
      B: { why: "Gravity g is unchanged by a magnetic gap.", counter: "Energy drains through induced current loops; cutting loops with slots suppresses braking." },
      D: { why: "Rim static charge is not the braking mechanism of an uncharged conductor in B.", counter: "Motional changing flux drives closed eddy loops inside the plate." },
    },
    rule: "Eddy currents in bulk conductor oppose motion (Lenz) and convert KE → I²R heat; radial slots break large loops.",
  },
  "phy-p11-09": {
    trapPerOption: {
      B: { why: "Divides voltage by turns ratio (step-down) and divides current by 5 too.", counter: "N_s > N_p steps voltage UP ×5 to 1,100 V and steps current DOWN ×5: I_p = 5 I_s = 2.0 A." },
      C: { why: "Gets V_s = 1,100 V but multiplies secondary current down instead of finding primary current.", counter: "Primary must supply MORE current at lower V: P_out = 1,100 × 0.40 = 440 W ⇒ I_p = 440/220 = 2.0 A." },
      D: { why: "Leaves V unchanged while changing current — violates equal flux per turn V/N.", counter: "V_s = V_p(N_s/N_p) = 1,100 V." },
    },
    rule: "Ideal transformer: V_s/V_p = N_s/N_p and I_p/I_s = N_s/N_p (power V_pI_p = V_sI_s).",
  },
  "phy-p11-10": {
    trapPerOption: {
      A: { why: "Turns ratio N_s/N_p is geometric; DC does not invert it.", counter: "Steady current holds B constant after switch-on, so secondary emf N_s dΦ/dt → 0." },
      C: { why: "Step-up vs step-down depends on N_s/N_p, not AC polarity; both fail under steady DC.", counter: "Here N_s/N_p = 1/20 gives 550 V on AC; DC stops continuous induction altogether." },
      D: { why: "Laminations reduce eddy losses but carry static magnetic flux readily.", counter: "Core carries DC flux (risking saturation); missing dΦ/dt plus heavy primary I²R is the problem." },
    },
    rule: "Transformer needs time-varying core flux (AC); steady DC gives no continuous dΦ/dt and loses primary inductive reactance.",
  },
  "phy-p11-11": {
    trapPerOption: {
      A: { why: "Reverses both ratios, thinking higher V drives larger current through fixed line R directly.", counter: "Load draws power P = VI cos φ: raising transmission V lowers I by 20× and I²R by 400×." },
      B: { why: "Scales loss linearly with current (1/20) instead of squaring.", counter: "Joule heating is I²R: (1/20)² = 1/400." },
      D: { why: "Keeps I unchanged while cutting loss 400× — with same R, I²R can only fall if I falls.", counter: "I drops 11/220 = 1/20, producing the 1/400 loss factor." },
    },
    rule: "Fixed delivered P and power factor: I ∝ 1/V, so line loss I²R ∝ 1/V².",
  },
  "phy-p11-12": {
    trapPerOption: {
      A: { why: "Confuses secondary current with secondary emf — an open battery/coil still develops terminal emf from changing flux.", counter: "Changing I_p changes shared flux through S, inducing 4.0 V even with I_s = 0." },
      B: { why: "Quotes M = 0.080 H as volts and copies 50 A·s⁻¹ as a current.", counter: "Multiply M × dI_p/dt = 0.080 × 50 = 4.0 V; open circuit carries 0 A." },
      C: { why: "Divides dI_p/dt by M (50 / 0.080 = 625) instead of multiplying.", counter: "From ε_s = −M dI_p/dt, units H × A·s⁻¹ = (V·s·A⁻¹)(A·s⁻¹) = V → 4.0 V." },
    },
    rule: "Mutual induction |ε_s| = M|dI_p/dt| needs changing primary current, not closed secondary current.",
  },
  "phy-p13-01": {
    trapPerOption: {
      B: { why: "A region full of free electrons and holes would conduct heavily rather than block diffusion.", counter: "Mobile carriers are largely swept/recombined out; uncovered dopant ions remain fixed in the lattice." },
      C: { why: "PN junction is made in one doped Si crystal — no copper plating forms the depletion layer.", counter: "Space charge comes from Group-III/Group-V dopant cores in silicon." },
      D: { why: "No vacuum gap exists, and uncovered ± ions create a strong internal field from n to p.", counter: "Built-in potential (~0.6–0.7 V Si) across the ionised region drives drift balancing diffusion." },
    },
    rule: "Depletion zone: diffused carriers recombine leaving fixed ionised donors (+, n-side) and acceptors (−, p-side); built-in E opposes diffusion.",
  },
  "phy-p13-02": {
    trapPerOption: {
      A: { why: "p to − and n to + is REVERSE bias, which widens depletion rather than narrowing it.", counter: "Like polarities repel majority carriers away from junction under reverse bias." },
      C: { why: "Both leads at + gives no forward p-to-n potential difference across the junction.", counter: "Forward needs p higher potential than n; zero bias still has equilibrium depletion width." },
      D: { why: "Polarity is forward, but width change is backwards.", counter: "Applied forward V opposes built-in barrier, pulling majority carriers inward and thinning depletion." },
    },
    rule: "Forward: p → +, n → − narrows depletion & lowers barrier; reverse: p → −, n → + widens it.",
  },
  "phy-p13-03": {
    trapPerOption: {
      A: { why: "Without reservoir capacitor, load voltage follows each passed sine hump down to zero — not constant peak DC.", counter: "Only one half-cycle conducts per 20 ms period, giving pulsating DC." },
      B: { why: "100 Hz full-wave output needs two alternating conduction paths (bridge or centre-tap pair).", counter: "One series diode blocks negative half-cycles entirely → 50 Hz pulse train." },
      D: { why: "Output never reverses polarity across the load because diode blocks reverse conduction.", counter: "Clipping one half-cycle removes sign reversal and yields non-zero DC mean V_p/π." },
    },
    rule: "Half-wave: one diode passes alternate half-cycles → ripple at supply f (50 Hz), ideal mean V_p/π; bridge full-wave → 2f, 2V_p/π.",
  },
  "phy-p13-04": {
    trapPerOption: {
      A: { why: "Bridge does not need a centre tap; opposite diagonal pairs steer both half-cycles into the same load polarity.", counter: "Trace + and − secondary half-cycles: each finds two series diodes through R_L in the same direction." },
      B: { why: "Two diodes conduct simultaneously on EACH half-cycle (four total over a full cycle).", counter: "Count the current path: secondary → D1 → load → D2 → secondary." },
      C: { why: "Using both half-cycles doubles, not halves, pulse frequency from 50 to 100 Hz.", counter: "Two pulses per 20 ms cycle = one every 10 ms = 100 Hz." },
    },
    rule: "Bridge: 4 diodes, diagonal pair conducts each half-cycle → unipolar load pulses at 2f (100 Hz), ideal mean 2V_p/π.",
  },
  "phy-p13-05": {
    trapPerOption: {
      B: { why: "Passive C adds no energy or extra mains cycles; it stores and releases charge within each cycle.", counter: "Between peaks diodes are reverse-biased and C discharges slowly through R_L." },
      C: { why: "Load current keeps one DC direction; C opposes rapid V changes rather than reversing load current.", counter: "I_C = C dV/dt smooths slope while net average flows through R_L." },
      D: { why: "Load resistance is unchanged; removing R_L would leave no discharge path or DC load current.", counter: "Time constant R_L C sets how little V droops between peaks." },
    },
    rule: "Smoothing C charges near peaks and supplies load when rectifier voltage falls (diodes off); ripple shrinks for larger R_L C / Δt.",
  },
  "phy-p13-06": {
    trapPerOption: {
      A: { why: "Forward-biased Zener behaves like an ordinary ~0.7 V diode and lacks series current limiting.", counter: "Regulation uses steep reverse-breakdown knee at V_Z with a series dropper resistor." },
      C: { why: "Raw AC across Zener clips rather than regulating rectified DC for the load.", counter: "Place after rectification/smoothing, cathode toward + rail (reverse-biased)." },
      D: { why: "Anode to + forward-biases the Zener so it never enters Zener breakdown.", counter: "Reverse bias means cathode positive relative to anode." },
    },
    rule: "Zener shunt regulator: reverse breakdown in parallel with load + series resistor setting I_R = I_Z + I_L.",
  },
  "phy-p13-07": {
    trapPerOption: {
      A: { why: "Reverse-biased LED blocks injection and does not emit normal LED light.", counter: "Photon emission needs forward minority-carrier injection/recombination; photodiode detects in reverse." },
      B: { why: "Photodiodes normally work below avalanche in reverse photoconductive (or unbiased photovoltaic) mode.", counter: "LED emits; photodiode measures photo-generated carriers ∝ light flux." },
      D: { why: "Zero-biased photodiode generates photovoltaic voltage/current, not coherent laser emission.", counter: "Keep energy direction straight: electrical → light (LED) vs light → electrical (photodiode)." },
    },
    rule: "LED: forward recombination emits hν ≈ E_g; photodiode: reverse-biased light absorption generates e–h photocurrent.",
  },
  "phy-p13-08": {
    trapPerOption: {
      A: { why: "Swaps donor/acceptor carrier types and adds net macroscopic charge.", counter: "Phosphorus (5 valence e⁻) frees electrons → n; boron (3) leaves holes → p; ionised cores balance charge." },
      B: { why: "Moderate doping shifts Fermi level/carrier density but preserves semiconductor band gap.", counter: "Si remains covalent semiconductor with E_g ≈ 1.1 eV." },
      C: { why: "Substitutional dopants sit on Si lattice sites covalently; no NaCl ionic lattice forms.", counter: "P⁺ core + delocalised e⁻ (or B⁻ + hole) preserves covalent host crystal." },
    },
    rule: "Group-V donors → n-type (electrons majority); Group-III acceptors → p-type (holes majority); bulk stays charge-neutral.",
  },
  "phy-p13-09": {
    trapPerOption: {
      B: { why: "Swaps collector and emitter currents; emitter carries the SUM and is slightly larger.", counter: "I_C = 3.96 mA < I_E = 3.96 + 0.04 = 4.00 mA." },
      C: { why: "Multiplies by β/10 (≈10) or misplaces 40 µA as 4 µA.", counter: "99 × 40 µA = 3,960 µA = 3.96 mA; add 40 µA for I_E." },
      D: { why: "Confuses mA with A (10⁻³ vs 10⁰): 40 µA × 99 stays milliamps.", counter: "40 × 10⁻⁶ × 100 ≈ 4 × 10⁻³ A = 4 mA, never 4 A." },
    },
    rule: "I_C = β I_B and KCL I_E = I_C + I_B (α = β/(β+1)).",
  },
  "phy-p13-10": {
    trapPerOption: {
      A: { why: "Quotes α itself as β; near α = 1 small base current makes β much larger than 1.", counter: "1 − α = 0.02 is the base fraction I_B/I_E; 0.98/0.02 = 49." },
      C: { why: "Rounds 1/(1 − α) = 50 instead of α/(1 − α) = 49.", counter: "β + 1 = 1/(1 − α) = 50, so β = 49." },
      D: { why: "Multiplies α by 100 instead of dividing by 1 − α.", counter: "Compute I_B/I_E = 0.02 → I_C/I_B = 0.98/0.02 = 49." },
    },
    rule: "α = I_C/I_E and I_E = I_C + I_B ⇒ β = α/(1 − α).",
  },
  "phy-p13-11": {
    trapPerOption: {
      A: { why: "Both reverse-biased is cutoff: negligible injection and I_C ≈ 0.", counter: "Linear amplification needs emitter injection (forward BE) with collection (reverse CB)." },
      B: { why: "Both strongly forward-biased is saturation: V_CE collapses small and β_forced loses linear control.", counter: "Keep CB reverse-biased for active current-source behaviour." },
      D: { why: "Open emitter breaks I_E = I_C + I_B path so normal transistor amplification stops.", counter: "Forward BE + reverse CB with all terminals connected gives controlled I_C." },
    },
    rule: "Forward-active NPN: B–E forward injects carriers; C–B reverse sweeps them into collector.",
  },
  "phy-p13-12": {
    trapPerOption: {
      A: { why: "Forgets output is taken at collector below R_C, not across R_C itself.", counter: "I_C rise increases resistor drop I_C R_C, leaving LESS voltage at collector → inverted." },
      B: { why: "Fixed +V_CC occurs only at cutoff (I_C ≈ 0), not active signal swing.", counter: "Active I_C varies with v_be, moving V_C oppositely." },
      C: { why: "Restricts collector drop to cutoff — in cutoff I_C ≈ 0 actually holds V_C near +V_CC.", counter: "Active-region base increases raise I_C and lower V_C = V_CC − I_C R_C; cutoff sits high." },
    },
    rule: "Common-emitter output at collector: V_C = V_CC − I_C R_C → rising base drive lowers V_C (180° inversion).",
  },
  "phy-p13-13": {
    trapPerOption: {
      B: { why: "Large input current contradicts infinite input impedance; no V₊ ≈ V₋ would rail output under huge A_OL.", counter: "Negative feedback nulls differential input while ideal inputs draw zero current." },
      C: { why: "Ideal op-amp has A_OL → ∞ and output Z → 0, the exact reverse.", counter: "Huge gain + feedback pins V₊ − V₋ ≈ v_out/A_OL ≈ 0; low Z_out drives loads." },
      D: { why: "In non-inverting circuits V₊ = v_in ≠ 0, so V₋ follows v_in rather than ground.", counter: "Use general V₋ ≈ V₊; call V₋ virtual earth only when V₊ is grounded." },
    },
    rule: "Ideal linear negative-feedback op-amp: i₊ = i₋ = 0 and V₊ ≈ V₋ ('virtual earth' only if V₊ = 0).",
  },
  "phy-p13-14": {
    trapPerOption: {
      A: { why: "Magnitude 2.0 V is right but drops the minus sign (that is non-inverting).", counter: "Current from +0.20 V into virtual-earth V₋ must come back through R_f from a NEGATIVE output: −2.0 V." },
      C: { why: "Multiplies by R_in/R_f = 0.10 instead of −R_f/R_in = −10.", counter: "Feedback resistor 100 kΩ is ten times input 10 kΩ → |gain| = 10." },
      D: { why: "Uses non-inverting formula 1 + R_f/R_in = +11 → +2.2 V (and misplaces decimal to 0.22).", counter: "Source enters V₋ through R_in (inverting), giving −10 × 0.20 = −2.0 V." },
    },
    rule: "Inverting amplifier: A_v = −R_f/R_in; V₋ virtual earth and KCL v_in/R_in = −v_out/R_f.",
  },
  "phy-p13-15": {
    trapPerOption: {
      A: { why: "Applies inverting gain −R_f/R₁ = −3 (or −(1+3) = −4) though signal drives V₊.", counter: "V₋ = V_out × R₁/(R₁+R_f) = V₊ ⇒ V_out = +4 V₊ = +2.0 V." },
      B: { why: "Computes R_f/R₁ = +3 × 0.5 = +1.5 V, forgetting the '1 +' from the divider.", counter: "Divider gain from output to V₋ is 10/(10+30) = 1/4, so closed-loop gain = 4." },
      D: { why: "Voltage-follower gain +1 needs R_f = 0 / R₁ open; here R_f/R₁ = 3.", counter: "With feedback network 30k/10k, gain is 1 + 3 = 4 → +2.0 V." },
    },
    rule: "Non-inverting amplifier: V₋ ≈ V₊ forms divider → A_v = 1 + R_f/R₁, no phase inversion.",
  },
  "phy-p13-16": {
    trapPerOption: {
      A: { why: "Sets AND = 1 when only one input is high (OR behaviour), though NOR = 0 follows.", counter: "AND needs BOTH A = 1 and B = 1; with B = 0, AND = 0." },
      B: { why: "Gives NOR output for (0,0) and sets OR = 0 despite A = 1.", counter: "One high input makes OR = 1, so NOR = NOT(1) = 0 → (0, 1, 0)." },
      C: { why: "Sets AND = 1, OR = 0 and NOR = 1 — inconsistent because NOR = 1 requires OR = 0 with BOTH low.", counter: "At (1,0): AND 0, OR 1, NOR 0." },
    },
    rule: "Evaluate A=1, B=0 directly: AND = A·B = 0; OR = A+B = 1; NOR = (A+B)̄ = 0.",
  },
  "phy-p13-17": {
    trapPerOption: {
      B: { why: "Universality is functional completeness, not input count (AND/OR/XOR also have two-input versions).", counter: "AND/OR alone cannot invert an all-1 or all-0 input set; NAND/NOR can." },
      C: { why: "NAND outputs (AB)̄, which at (1,1) is 0 whereas A + B = 1; inversion is essential.", counter: "Three NANDs make OR: Ā = NAND(A,A), B̄ = NAND(B,B), then NAND(Ā,B̄) = A + B." },
      D: { why: "Standard NAND/NOR operate on logic levels powered by DC rails like other gates.", counter: "Their truth tables alone generate any Boolean function." },
    },
    rule: "NAND/NOR universality: tied inputs make NOT; De Morgan combinations then build AND and OR.",
  },
  "phy-p13-18": {
    trapPerOption: {
      A: { why: "0,1,1,0 is XOR (ĀB + AB̄), high on unequal inputs — the complement asked.", counter: "Test (0,0): ĀB̄ = 1·1 = 1; test (0,1): AB = 0 and ĀB̄ = 0 → 0." },
      C: { why: "1,1,1,0 is NAND = (AB)̄, high whenever inputs are not both 1.", counter: "At (0,1) NAND is 1 but AB + ĀB̄ = 0 + 0 = 0." },
      D: { why: "0,0,0,1 is AND = AB alone, dropping the ĀB̄ term that fires at (0,0).", counter: "Include both product terms: (0,0) gives 1 via ĀB̄ and (1,1) gives 1 via AB." },
    },
    rule: "AB + ĀB̄ = XNOR: output 1 when inputs are EQUAL (0,0) or (1,1); XOR is ĀB + AB̄ (inputs differ).",
  },
  "phy-p13-19": {
    trapPerOption: {
      A: { why: "Direct supply-to-base connection destroys base–emitter junction / logic pin with uncontrolled current.", counter: "Size R_B from (V_drive − V_BE)/I_B for forced-β saturation within pin and BJT limits." },
      B: { why: "Unclamped coil turn-off produces V = L di/dt spikes that can exceed V_CEO and punch through the NPN.", counter: "Clamp diode provides decay path at ~0.7 V above rail instead of destructive spike." },
      D: { why: "Forward-biased across coil would short the coil/supply whenever transistor turns ON.", counter: "Diode is reverse-biased during ON and conducts only when switch-off reverses coil voltage polarity." },
    },
    rule: "BJT relay switch: base resistor limits I_B; reverse-connected flyback diode across coil clamps inductive L di/dt at turn-off.",
  },
  "phy-p13-20": {
    trapPerOption: {
      A: { why: "Ā + B̄ complements inputs but keeps OR (that equals (AB)̄, NAND).", counter: "Test A=0,B=1: (A+B)̄ = 0 while Ā+B̄ = 1; Ā·B̄ = 0 matches." },
      B: { why: "AB is 1 only at (1,1), where (A+B)̄ = 0.", counter: "NOR is high ONLY at (0,0), exactly Ā·B̄." },
      C: { why: "Dropping the overbar completely inverts the truth table.", counter: "(A+B)̄ = NOT(A+B) = Ā·B̄." },
    },
    rule: "De Morgan: (A + B)̄ = Ā·B̄ and (AB)̄ = Ā + B̄ — complement each input AND swap operator.",
  },
  "lr-b1-t01-01": {
    trapPerOption: {
      B: { why: "Overstates what SMS needs: basic phones receive SMS and a family/clinic phone can hold the code without data.", counter: "Negating personal smartphone+data ownership (patient uses a basic phone) does not stop code delivery if access still works." },
      C: { why: "Introduces cost ranking when the prediction concerns LOST referrals, not total budget share.", counter: "Even if printing is a tiny expense, reliable code access can still prevent lost referrals." },
      D: { why: "Staff enjoyment may help adoption but is neither stated nor necessary for patients to carry a valid code.", counter: "Deny D (doctors dislike typing yet send codes): referrals can still arrive intact if patients can present them." },
    },
    rule: "Necessary-assumption negation test: deny the option; if the prediction collapses, it is required. Reject stronger-than-needed conditions.",
  },
  "lr-b1-t01-02": {
    trapPerOption: {
      A: { why: "Affirms the consequent: treats passing a necessary screen as sufficient for shortlisting.", counter: "Many may pass documents yet miss merit/quota cutoffs; Shortlisted ⊆ Passed does not reverse." },
      B: { why: "Directly contradicts 'All shortlisted passed': intersection of Shortlisted and Failed is empty.", counter: "Universal All S → P rules out any S that is ¬P." },
      D: { why: "Leaps past interview shortlisting to final admission and turns necessity into a guarantee.", counter: "The premises stop at interview shortlist; nothing proves final admission." },
    },
    rule: "From Shortlisted → Passed check, only the contrapositive Failed check → Not shortlisted must follow; converse/inverse errors fail.",
  },
  "lr-b1-t05-01": {
    trapPerOption: {
      A: { why: "Shortening registration hours reduces access and shifts crowding rather than separating quick pickups from paid sign-ups.", counter: "Target the shared-counter conflict: split report pickup from paid first-time registration." },
      B: { why: "Penalising patients leaves both transaction types competing at the same counter, so service-time imbalance remains.", counter: "Change the process bottleneck, not patient behaviour forced by one undifferentiated line." },
      D: { why: "Adding fresh requisition paperwork increases handling time without separating report collection from registration.", counter: "Reports are already printed; a separate verified pickup channel clears fast transactions out of the paid queue." },
    },
    rule: "Best course of action removes the specific operational cause practically; punishment, access cuts or added paperwork do not unmerge shared queues.",
  },
};
