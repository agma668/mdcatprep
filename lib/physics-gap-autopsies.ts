// Per-option distractor autopsies for the 40 first-party P-01 & P-12 gap items
// (lib/physics-gap-questions.ts), authored 2026-12-10 against each item's stem,
// four options and worked rationale. Keyed by stable question `key`; no question
// row, option order or answer key is touched.

import type { DistractorAutopsy } from "./distractor-autopsies.ts";

export const PHYSICS_GAP_AUTOPSIES: Record<string, DistractorAutopsy> = {
  // ── P-01 · Vectors and Equilibrium ───────────────────────────────────────
  "phy-p01-01": {
    trapPerOption: {
      B: { why: "Swaps sine and cosine: 50 × 0.6 = 30 N is taken along x and 50 × 0.8 = 40 N along y.", counter: "Angle is measured from +x, so x is adjacent → Fx = F cos θ = 40 N." },
      C: { why: "Assumes an axis-aligned force keeps its full 50 N on BOTH axes (or treats 37° like 45°).", counter: "Components of one vector must satisfy Fx² + Fy² = F² = 2500; 50² + 50² = 5000 fails." },
      D: { why: "Gets both magnitudes right but reads 'above +x' as a negative y-component.", counter: "Above the +x-axis means Fy > 0; reserve −y for below the axis." },
    },
    rule: "Component adjacent to the given angle uses cosine; opposite uses sine, with sign set by the quadrant.",
  },
  "phy-p01-02": {
    trapPerOption: {
      A: { why: "Confuses A · B = 0 with maximum dot product AB at θ = 0°.", counter: "A · B = AB cos θ is MAXIMUM at 0° (cos 0° = 1), not zero." },
      C: { why: "Picks a mid-angle where vectors are 'partly independent', forgetting cos 45° ≠ 0.", counter: "cos 45° = +√2/2, so A · B = AB/√2 > 0 — only cos 90° = 0." },
      D: { why: "Associates zero dot product with opposite vectors; anti-parallel gives −AB, the minimum.", counter: "cos 180° = −1 → A · B = −AB; zero requires perpendicularity (90°)." },
    },
    rule: "For non-zero vectors, A · B = 0 ⇔ cos θ = 0 ⇔ θ = 90°.",
  },
  "phy-p01-03": {
    trapPerOption: {
      A: { why: "Reverses the sign of cosine in the first quadrant: acute angles give positive A · B.", counter: "For 0° ≤ θ < 90°, cos θ > 0 → A · B > 0." },
      B: { why: "Single-angle trap: θ = 0° is one specific case and actually gives +AB, not a negative product.", counter: "A negative dot product holds across an interval of angles, and θ = 0° gives the positive maximum." },
      D: { why: "Sets A · B = 0 (perpendicular) instead of strictly negative.", counter: "At 90°, cos 90° = 0; negativity starts just past 90° and includes 180°." },
    },
    rule: "Sign of A · B follows cos θ: positive for acute, zero at 90°, negative for 90° < θ ≤ 180°.",
  },
  "phy-p01-04": {
    trapPerOption: {
      A: { why: "Uses the MAXIMUM cross-product magnitude AB (which needs θ = 90°) for parallel vectors.", counter: "|A × B| = AB sin θ; parallel means θ = 0° or 180°, and sin 0° = sin 180° = 0." },
      B: { why: "Inserts an arbitrary 45° angle even though parallel fixes θ at 0° or 180°.", counter: "Parallel vectors have no perpendicular component, so the sine factor is 0, not cos 45°." },
      C: { why: "Confuses magnitude (never negative) and anti-parallel dot product (−AB).", counter: "A magnitude is ≥ 0, and anti-parallel cross product is still the zero vector, not −AB." },
    },
    rule: "Cross product vanishes for parallel/anti-parallel vectors; dot product vanishes for perpendicular ones.",
  },
  "phy-p01-05": {
    trapPerOption: {
      A: { why: "Reverses the cyclic order (left-hand rule or j × i memorised in place of i × j).", counter: "Cyclic i → j → k: i × j = +k; only j × i = −k." },
      C: { why: "Applies the parallel-vector rule i × i = 0 to perpendicular unit vectors.", counter: "i ⊥ j (90°), so |i × j| = sin 90° = 1, not 0." },
      D: { why: "Treats cross product like a projection back into the xy-plane.", counter: "A × B is perpendicular to BOTH inputs, so it must lie along ±k, never j." },
    },
    rule: "Right-hand cyclic products: i × j = k, j × k = i, k × i = j; reversing order flips sign.",
  },
  "phy-p01-06": {
    trapPerOption: {
      B: { why: "Quotes i × j = k without noticing the operands were swapped to j × i.", counter: "Underline the order: B × A = −(A × B), so j × i = −k." },
      C: { why: "Loses perpendicularity and returns one of the input unit vectors.", counter: "Any cross product of xy-plane vectors lies along ±z (±k), never along i." },
      D: { why: "Thinks swapping order cancels to zero like a scalar difference.", counter: "j ⊥ i, so magnitude is still 1; only the direction flips to −k." },
    },
    rule: "Cross product is anti-commutative: B × A = −(A × B).",
  },
  "phy-p01-07": {
    trapPerOption: {
      A: { why: "Adds perpendicular magnitudes arithmetically (6 + 8 = 14) and assumes 45°.", counter: "Perpendicular vectors add by Pythagoras: √(6² + 8²) = 10 N, never 6 + 8." },
      B: { why: "Gets R = 10 N but swaps the tangent ratio, taking tan θ = 6/8 instead of 8/6.", counter: "Angle north of east has opposite = north (8) and adjacent = east (6): tan θ = 8/6 = 4/3 → 53°." },
      D: { why: "Subtracts 8 − 6 = 2 N as if the forces were collinear and opposite.", counter: "East and north are 90° apart, not opposite; use components, not scalar subtraction." },
    },
    rule: "For perpendicular components: R = √(Fx² + Fy²) and tan θ(north of east) = Fnorth / Feast.",
  },
  "phy-p01-08": {
    trapPerOption: {
      A: { why: "3 N looks 'too small to cancel', yet it is the exact minimum at 180° (7 − 4 = 3 N).", counter: "Minimum resultant |F₁ − F₂| = 3 N IS achievable when the forces oppose each other." },
      B: { why: "7 N feels unrelated to 7 and 4, but intermediate angles give every value from 3 N to 11 N.", counter: "R(θ) = √(7² + 4² + 56 cos θ) varies continuously through 7 N (cos θ = −4/7)." },
      C: { why: "11 N is the sum, which seems impossible unless you check collinearity.", counter: "Maximum resultant F₁ + F₂ = 11 N occurs at θ = 0°; the question asks which value is impossible (2 N)." },
    },
    rule: "Resultant of two forces is bounded by |F₁ − F₂| ≤ R ≤ F₁ + F₂ — check the wording 'impossible'.",
  },
  "phy-p01-09": {
    trapPerOption: {
      A: { why: "Uses 2F, the result for 0° (or forgets cos 120° is negative).", counter: "2F is the θ = 0° maximum; at 120° the forces partly cancel." },
      C: { why: "Applies R = √3 F, which belongs to equal forces at 60° (2F cos 30°), not 120°.", counter: "Use R = 2F cos(θ/2): at 120°, 2F cos 60° = F; √3 F comes from θ = 60°." },
      D: { why: "Assumes obtuse forces cancel completely — full cancellation needs equal forces at 180°.", counter: "R = F√(2 + 2 cos 120°) = F√(2 − 1) = F ≠ 0; zero requires θ = 180°." },
    },
    rule: "Equal forces F at angle θ: R = 2F cos(θ/2) — gives 2F at 0°, √3 F at 60°, F at 120°, 0 at 180°.",
  },
  "phy-p01-10": {
    trapPerOption: {
      B: { why: "Gives the RESULTANT of the first two forces (10 N at 53° N of E) instead of the equilibrant.", counter: "The third force must cancel the resultant: same 10 N, opposite direction (53° south of west)." },
      C: { why: "Adds magnitudes (6 + 8 = 14) and guesses SW by compass quadrant.", counter: "Even in the opposite quadrant, magnitude comes from √(6² + 8²) = 10 N, not 14 N." },
      D: { why: "Uses scalar difference 8 − 6 = 2 N along one axis.", counter: "Equilibrant components are (−6 N, −8 N) → magnitude 10 N, not 2 N." },
    },
    rule: "Equilibrant = −(resultant of the other forces): equal magnitude, direction reversed by 180°.",
  },
  "phy-p01-11": {
    trapPerOption: {
      A: { why: "Returns A itself; its magnitude is 5, not 1.", counter: "A unit vector is A/|A|; check √(3² + 4²) = 5 ≠ 1." },
      B: { why: "Normalises by coefficient count (i + j has magnitude √2) and drops the 3:4 direction.", counter: "i + j points at 45° with magnitude √2; 3i + 4j points at 53.1°." },
      D: { why: "Divides by 5 but swaps the x and y coefficients (0.8 along i, 0.6 along j).", counter: "Keep each component over |A|: x stays 3/5 = 0.6 and y stays 4/5 = 0.8." },
    },
    rule: "Â = A/|A| divides EACH component by |A| = √(Ax² + Ay²); verify |Â| = 1 and direction preserved.",
  },
  "phy-p01-12": {
    trapPerOption: {
      A: { why: "Adds x-coordinates (6 + 2 = 8) and y-coordinates (3 + (−1) = 2) instead of subtracting.", counter: "Displacement is r_final − r_initial, never the sum of positions." },
      B: { why: "Gets Δx = 6 − 2 = 4 right but drops the double negative in Δy: 3 − (−1) ≠ 2.", counter: "Bracket negative coordinates: Δy = 3 − (−1) = 3 + 1 = +4 m." },
      C: { why: "Computes initial − final ((2 − 6) = −4) and mis-signs y to −4, reversing displacement.", counter: "From (2, −1) to (6, 3) moves right (+x) and up (+y), so BOTH components are positive." },
    },
    rule: "Δr = (x₂ − x₁)i + (y₂ − y₁)j — final minus initial, with parentheses around negative coordinates.",
  },
  "phy-p01-13": {
    trapPerOption: {
      A: { why: "Computes F sin 60° = 8.7 N (the y-component) when asked for projection on x.", counter: "Scalar projection on x is F · i = F cos 60° = 5.0 N; 8.7 N belongs to y." },
      C: { why: "Takes the full magnitude 10 N as if the force lay along x.", counter: "Full magnitude projects only at θ = 0°; at 60° multiply by cos 60° = 0.5." },
      D: { why: "Zero projection applies only at 90° to the axis.", counter: "cos 60° = 0.5 ≠ 0; zero requires the vector to be perpendicular to x." },
    },
    rule: "Scalar projection of F on a unit direction n̂ is F · n̂ = F cos θ (adjacent axis).",
  },
  "phy-p01-14": {
    trapPerOption: {
      B: { why: "Slips a decimal place (treats 0.40 m like 0.25 m in 25 / 0.25 = 100, overstating the product tenfold).", counter: "Multiply 0.40 × 25 = 10 N·m; check magnitude: less than half a metre × 25 N must be near 10 N·m." },
      C: { why: "Computes F / r = 25 / 0.40 = 62.5, inverting the proportionality with distance.", counter: "Longer wrench = MORE torque for the same force: τ = rF⊥ = 10 N·m." },
      D: { why: "Confuses 'perpendicular to wrench' with 'line of action through pivot' (which would give 0).", counter: "Perpendicular pull (θ = 90°) gives MAXIMUM torque rF, not zero." },
    },
    rule: "τ = r F sin θ; at 90°, τ = rF — multiply distance by force.",
  },
  "phy-p01-15": {
    trapPerOption: {
      A: { why: "Assumes any non-zero force on a long rod gives maximum turning effect.", counter: "Maximum torque needs θ = 90°; through the hinge means θ = 0° or 180° → τ = 0." },
      B: { why: "Uses the full rod length L as the moment arm even though the force line passes through the pivot.", counter: "Moment arm is the PERPENDICULAR distance from pivot to line of action — here 0, not L." },
      D: { why: "Tries to rescue a non-zero answer via sign ('negative'), but torque through the pivot is zero either way.", counter: "Sign distinguishes clockwise/anticlockwise only when a moment arm exists; r⊥ = 0 forces τ = 0." },
    },
    rule: "Line of action through the pivot ⇒ moment arm = 0 ⇒ τ = 0, regardless of force size or rod length.",
  },
  "phy-p01-16": {
    trapPerOption: {
      A: { why: "Computes the turning component F sin 30° = 10 N and stops without multiplying by r = 0.50 m.", counter: "10 N is a FORCE, not N·m: τ = r(F sin 30°) = 0.50 × 10 = 5.0 N·m." },
      B: { why: "Uses cos 30° (radial component 17.3 N) scaled by r, choosing the component that does NOT turn.", counter: "Torque uses the component perpendicular to r: F sin 30°, not F cos 30°." },
      C: { why: "Multiplies rF = 0.50 × 20 = 10 and doubles / ignores sin 30°, treating 30° as 90°.", counter: "rF = 10 N·m is only the maximum at 90°; at 30° multiply by sin 30° = 0.5 → 5.0 N·m." },
    },
    rule: "τ = rF sin θ where θ is the angle between r and F — watch both the sine factor and units (N·m vs N).",
  },
  "phy-p01-17": {
    trapPerOption: {
      A: { why: "Swaps the two equilibrium conditions: ΣF = 0 is translational, not rotational.", counter: "First condition ΣF = 0 → no linear acceleration; rotational equilibrium needs Στ = 0." },
      C: { why: "Equates equilibrium with being motionless, forgetting constant velocity (and possible couple spin-up).", counter: "ΣF = 0 means a = 0 (rest OR uniform straight-line motion), and a couple can still rotate the body." },
      D: { why: "Asserts zero angular momentum in every frame — constant angular momentum need not be zero.", counter: "Στ = 0 implies constant angular momentum, not L = 0; ΣF = 0 alone says even less about rotation." },
    },
    rule: "ΣF = 0 ⇒ zero linear acceleration only; complete equilibrium also requires Στ = 0.",
  },
  "phy-p01-18": {
    trapPerOption: {
      B: { why: "Stops at the first condition; a steering-wheel couple has ΣF = 0 yet angularly accelerates.", counter: "Always test BOTH: a couple satisfies ΣF = 0 while Στ = Fd ≠ 0." },
      C: { why: "Zero net torque alone still permits a non-zero resultant force to accelerate the centre of mass.", counter: "Στ = 0 about the centre of mass leaves α = 0, but ΣF ≠ 0 still gives linear acceleration." },
      D: { why: "Confuses mechanical equilibrium with zero kinetic energy (being at rest).", counter: "A body moving at constant velocity or spinning at constant ω has KE > 0 and can be in full equilibrium." },
    },
    rule: "Complete mechanical equilibrium = ΣF = 0 AND Στ = 0 (zero linear AND angular acceleration, not zero speed).",
  },
  "phy-p01-19": {
    trapPerOption: {
      A: { why: "Cancels one F against the other incompletely (ΣF = F) and misses that non-collinear torques add.", counter: "Opposite equal vectors sum to 0; separated lines of action give a non-zero couple Fd." },
      B: { why: "Sees opposite forces and cancels BOTH force and torque as if they acted on the same line.", counter: "Collinear opposite forces give Στ = 0; parallel separated forces turn in the SAME sense → Στ = Fd." },
      D: { why: "Adds magnitudes to 2F as if the forces pointed the same way.", counter: "Vector sum of +F and −F is 0; only the torque magnitude adds to Fd." },
    },
    rule: "Couple: ΣF = 0, moment = F × perpendicular separation d, independent of pivot.",
  },
  "phy-p01-20": {
    trapPerOption: {
      A: { why: "Puts the heavier child on the SAME (left) side and adds weights (700 × x ≈ 600 / wrong balance).", counter: "Both children on the left turn the same way — the 400 N child must sit on the RIGHT." },
      B: { why: "Assumes equal distances (2.0 m) balance unequal weights.", counter: "Equal arms balance only equal weights: 400 × 2 = 800 N·m > 300 × 2 = 600 N·m." },
      C: { why: "Halves 2.0 m or inverts the weight ratio (300/400 vs 400/300 mishandled to 1.0 m).", counter: "Heavier child sits CLOSER: x = (300 × 2.0)/400 = 1.5 m right." },
    },
    rule: "Rotational balance about pivot: W₁d₁ = W₂d₂ on OPPOSITE sides — heavier weight takes the shorter arm.",
  },

  // ── P-12 · Alternating Current ───────────────────────────────────────────
  "phy-p12-01": {
    trapPerOption: {
      A: { why: "Quotes the peak 311 V as RMS, forgetting mains ratings are RMS values.", counter: "For a sinusoid V_rms = V₀/√2 < V₀ → 311/1.414 ≈ 220 V." },
      C: { why: "Multiplies by √2 (311 × 1.414 ≈ 440), converting RMS→peak in the wrong direction.", counter: "Peak is larger than RMS: given V₀ = 311 V, divide by √2 to get ~220 V." },
      D: { why: "Divides by 2 (mean-rectified-style halving) instead of √2.", counter: "RMS of sin θ uses mean of sin²θ = 1/2, then a square root → factor 1/√2, not 1/2." },
    },
    rule: "Sinusoid: V_rms = V₀/√2 and I_rms = I₀/√2 (Pakistan 220 V mains ↔ ~311 V peak).",
  },
  "phy-p12-02": {
    trapPerOption: {
      A: { why: "Uses I₀/2 instead of I₀/√2 — the classic RMS denominator slip.", counter: "Root of mean square gives I₀/√2; I₀/2 underestimates heating by a factor of 2." },
      B: { why: "Algebraic mean over a full symmetric AC cycle is 0 A, which clearly cannot describe heating.", counter: "Square first (removing sign), average, then take the root — equivalent steady DC heating." },
      D: { why: "Defines the peak (maximum instantaneous) current rather than the effective heating current.", counter: "Peak is I₀; RMS is smaller (I₀/√2) and matches equal I²R heating." },
    },
    rule: "RMS current = steady DC current producing the same average heating power I²R in the same resistor.",
  },
  "phy-p12-03": {
    trapPerOption: {
      B: { why: "Writes T = f-style reciprocal slip (1/50 confused with 1/20 or 50 ms).", counter: "T = 1/f = 1/50 s = 0.020 s (20 ms), not 0.050 s." },
      C: { why: "Drops a factor of ten (0.20 s = 5 Hz), misplacing the decimal in 1/50.", counter: "2/100 = 0.02 s; check f × T = 50 × 0.020 = 1." },
      D: { why: "Treats 50 cycles per second as 50 seconds per cycle, inverting T and f.", counter: "Higher frequency means SHORTER period: T = 1/f = 0.020 s." },
    },
    rule: "T = 1/f; at 50 Hz one full cycle is 20 ms and each half-cycle reversal is 10 ms.",
  },
  "phy-p12-04": {
    trapPerOption: {
      A: { why: "Divides 5.0 A by √2 (5/1.41 ≈ 3.5 A) when going FROM RMS TO peak.", counter: "Going RMS → peak multiplies: I₀ = √2 I_rms ≈ 7.1 A; dividing goes peak → RMS." },
      B: { why: "Treats RMS and peak as equal (true for DC or square wave magnitude, not a sinusoid).", counter: "A sinusoid sits below its peak most of the cycle, so I₀ = 1.41 × I_rms > 5.0 A." },
      C: { why: "Doubles the RMS current (2 × 5 = 10 A) instead of multiplying by √2.", counter: "Use √2 ≈ 1.41, never 2: I₀ ≈ 7.1 A." },
    },
    rule: "Peak → RMS divides by √2; RMS → peak multiplies by √2 (peak is always larger for a sine wave).",
  },
  "phy-p12-05": {
    trapPerOption: {
      A: { why: "Applies the pure-capacitor phase rule (I leads V by 90°) to a resistor.", counter: "Only C gives I leading V (ICE); a pure R obeys v = iR at every instant → φ = 0." },
      C: { why: "Applies the pure-inductor phase rule (I lags V by 90°) to a resistor.", counter: "ELI is for inductors; resistors have no energy-storage derivative, so V and I peak together." },
      D: { why: "Invents a 45° shift (which requires comparable R and net reactance in a mixed circuit).", counter: "The stem says ONLY a pure ohmic resistor: X = 0, φ = 0°." },
    },
    rule: "Pure R: in phase (φ = 0). Pure L: V leads I by 90° (ELI). Pure C: I leads V by 90° (ICE).",
  },
  "phy-p12-06": {
    trapPerOption: {
      A: { why: "Treats the inductor like a resistor, ignoring v_L = L di/dt.", counter: "Because v_L depends on di/dt, V and I cannot peak together in an ideal inductor." },
      B: { why: "Swaps inductor and capacitor mnemonics (says current leads).", counter: "ELI: in an inductor L, E (voltage) leads I — so current LAGS voltage by 90°." },
      D: { why: "Doubles the quarter-cycle shift to 180° (which would mean v = −k i).", counter: "Differentiating sin ωt gives cos ωt = sin(ωt + 90°) — a 90° shift, not 180°." },
    },
    rule: "Ideal inductor: current lags voltage by 90° (ELI — voltage E before current I in L).",
  },
  "phy-p12-07": {
    trapPerOption: {
      B: { why: "Applies the inductor rule (current lags) to a capacitor.", counter: "ICE: in a capacitor C, I comes before E — current LEADS voltage by 90°." },
      C: { why: "Assumes Ohm-like simultaneity; a capacitor obeys i = C dv/dt instead.", counter: "Current is largest when voltage is changing fastest (crossing zero), so they are not in phase." },
      D: { why: "Uses a partial-reactance 45° lag even though the circuit has an ideal capacitor ONLY.", counter: "With no R or L, the phase difference is the full 90° (lead), not 45°." },
    },
    rule: "Ideal capacitor: current leads voltage by 90° (ICE — I before E in C).",
  },
  "phy-p12-08": {
    trapPerOption: {
      A: { why: "Applies the CAPACITOR inverse-frequency law (X_C ∝ 1/f) to an inductor.", counter: "Inductor: X_L = 2πfL ∝ f → doubling f doubles X_L; halving is X_C." },
      B: { why: "Squares the frequency factor (2² = 4) as if X_L ∝ f² (confusing with energy or ω² in resonance).", counter: "X_L = 2πfL is first power in f: f → 2f gives X_L → 2X_L." },
      C: { why: "Treats reactance like fixed ohmic resistance R independent of frequency.", counter: "Resistance R is frequency-independent; inductive reactance grows linearly with f." },
    },
    rule: "X_L = 2πfL ∝ f (inductor opposes higher f more); X_C = 1/(2πfC) ∝ 1/f.",
  },
  "phy-p12-09": {
    trapPerOption: {
      A: { why: "Reverses the limits: X_C → ∞ is the DC / f → 0 behaviour (blocks DC once charged).", counter: "X_C = 1/(2πfC): large f puts a large number in the denominator → X_C → 0." },
      C: { why: "Confuses capacitance C (geometry/dielectric property) with capacitive reactance X_C.", counter: "C stays fixed, but X_C depends inversely on supply frequency." },
      D: { why: "Quotes 2πfC (which has units of siemens, 1/Ω) instead of its reciprocal.", counter: "Units check: 2πfC is in Ω⁻¹; reactance in ohms is 1/(2πfC)." },
    },
    rule: "Capacitor blocks DC (X_C → ∞ as f → 0) and passes high-frequency AC (X_C → 0 as f → ∞).",
  },
  "phy-p12-10": {
    trapPerOption: {
      A: { why: "Forgets the factor 2 in ω = 2πf, computing πfL = 50 Ω.", counter: "Angular frequency is ω = 2πf, so X_L = 2π × 50 × (1/π) = 100 Ω." },
      B: { why: "Inverts the formula to 1/(2πfL) (capacitive form) → 0.01 Ω.", counter: "For an inductor multiply: X_L = 2πfL = 100 Ω; reciprocal form belongs to X_C." },
      D: { why: "Loses π cancellation and doubles again (2 × 2 × 50 = 200).", counter: "Write L = 1/π H explicitly so π cancels once: 2 × 50 = 100 Ω." },
    },
    rule: "X_L = ωL = 2πfL — cancel π before reaching for any approximation.",
  },
  "phy-p12-11": {
    trapPerOption: {
      B: { why: "Keeps 50 Ω unchanged as though reactance were ordinary resistance.", counter: "Same C, doubled f: X_C = 1/(2πfC) must change — here it halves to 25 Ω." },
      C: { why: "Doubles reactance to 100 Ω, applying X_L ∝ f instead of X_C ∝ 1/f.", counter: "Capacitor opposes high frequency LESS: 50 Hz → 100 Hz halves X_C from 50 Ω to 25 Ω." },
      D: { why: "Divides by 4 (50/4 = 12.5 Ω), squaring the frequency ratio.", counter: "X_C has first-power inverse dependence: ratio = f₁/f₂ = 50/100 = 1/2 → 25 Ω." },
    },
    rule: "For fixed C: X_C₂ = X_C₁ × (f₁/f₂) — inverse proportion, first power.",
  },
  "phy-p12-12": {
    trapPerOption: {
      A: { why: "Multiplies V_rms I_rms without the power factor cos 90° = 0 (apparent power, not average real power).", counter: "P_av = V_rms I_rms cos φ; for pure L, φ = 90° → cos φ = 0." },
      B: { why: "Copies I²R Joule heating with X_L in place of R — reactance stores/returns energy, it is not resistance.", counter: "I²X_L is reactive power exchange, not dissipated heat; ideal L dissipates 0 W." },
      C: { why: "Uses V²/X_L by analogy with V²/R, again treating reactance as a dissipative resistor.", counter: "Only R converts electrical energy irreversibly to heat; ideal X_L averages zero net energy." },
    },
    rule: "Ideal L or C dissipates zero average power over a cycle (cos 90° = 0); only resistance dissipates heat.",
  },
  "phy-p12-13": {
    trapPerOption: {
      A: { why: "Takes P = V numerically (220 W) or multiplies V × 1 A without finding I = V/R = 2 A.", counter: "Find I_rms = 220/110 = 2 A first, then P = V I = 440 W." },
      C: { why: "Stops at the current I = V/R = 2 A (or computes V/R²) and reports amperes as watts.", counter: "2 is the current in A; power is V²/R = 220²/110 = 440 W." },
      D: { why: "Uses V/2 = 110 W (halving for AC as if average of a sine were half).", counter: "220 V is ALREADY RMS — no extra ÷2 or ÷√2 is needed in P = V_rms²/R." },
    },
    rule: "With RMS values on a pure resistor: P = V_rms I_rms = V_rms²/R = I_rms²R directly.",
  },
  "phy-p12-14": {
    trapPerOption: {
      A: { why: "Uses cos φ = 0, which is the pure-inductor / pure-capacitor case (no real power).", counter: "Pure resistor has φ = 0°, so cos 0° = 1 — maximum real power for given V_rms I_rms." },
      B: { why: "Picks cos 60° = 0.5 from a mixed reactive circuit rather than a purely resistive load.", counter: "'Purely resistive' sets X = 0 → φ = 0° → power factor = 1." },
      D: { why: "Mixes in √2 from peak/RMS conversion; power factor is a cosine and cannot exceed 1.", counter: "0 ≤ |cos φ| ≤ 1 always; pure R sits at the upper bound 1." },
    },
    rule: "Power factor = cos φ = R/Z: pure R → 1; pure L/C → 0; never > 1.",
  },
  "phy-p12-15": {
    trapPerOption: {
      B: { why: "Describes an inductive circuit above resonance (X_L > X_C) AND pairs it with leading current (backwards).", counter: "X_L > X_C makes current LAG; series resonance requires X_L = X_C." },
      C: { why: "Applies the ideal PARALLEL-LC resonance intuition (∞ impedance) to a SERIES RLC circuit.", counter: "In series, reactances subtract: X_L − X_C = 0 leaves minimum Z = R and maximum current." },
      D: { why: "Sets power factor to 0 (purely reactive), when cancelling reactances makes the circuit purely resistive.", counter: "At series resonance Z = R and φ = 0°, so cos φ = 1, not 0." },
    },
    rule: "Series resonance: X_L = X_C ⇒ Z_min = R, I_max = V/R, φ = 0°, power factor = 1.",
  },
  "phy-p12-16": {
    trapPerOption: {
      A: { why: "Assumes f₀ increases with L (or ignores the square root: √4 = 2 in the numerator).", counter: "L sits inside √(LC) in the denominator: larger L LOWERS f₀, by √4 = 2." },
      B: { why: "Quadruples f₀, both inverting the proportionality and dropping the square root.", counter: "f₀ ∝ 1/√L: L → 4L gives f₀ → f₀/2, never 4f₀." },
      C: { why: "Treats resonant frequency as independent of component values.", counter: "f₀ = 1/(2π√(LC)) depends directly on both L and C; changing L ×4 halves f₀." },
    },
    rule: "f₀ ∝ 1/√(LC): multiplying L (or C) by k² divides f₀ by k — square-root scaling.",
  },
  "phy-p12-17": {
    trapPerOption: {
      A: { why: "Adds R + (X_L − X_C) = 30 + 40 = 70 Ω arithmetically instead of in quadrature.", counter: "R and net X are perpendicular phasors: Z = √(R² + X²) = √(30² + 40²) = 50 Ω." },
      C: { why: "Adds all three magnitudes 30 + 80 + 40 = 150 Ω without subtracting X_C from X_L.", counter: "First net X = X_L − X_C = 40 Ω, then Pythagoras with R = 30 Ω → 50 Ω." },
      D: { why: "Reports only the net reactance |X_L − X_C| = 40 Ω and drops R entirely.", counter: "Impedance includes resistance: Z = √(R² + (X_L − X_C)²), not |X_L − X_C| alone." },
    },
    rule: "Series RLC: X = X_L − X_C, then Z = √(R² + X²) — subtract reactances, combine with R by Pythagoras.",
  },
  "phy-p12-18": {
    trapPerOption: {
      A: { why: "Defaulting to 'AC current lags' from inductor drills even though X_C > X_L makes net reactance capacitive.", counter: "Check the sign of X = X_L − X_C: negative (capacitive) → current LEADS voltage." },
      B: { why: "Treats unequal reactances as cancelling; purely resistive behaviour requires X_C = X_L exactly.", counter: "X_C > X_L leaves X < 0, so φ ≠ 0 — not purely resistive." },
      D: { why: "Extends 'pure C dissipates zero power' to a series RLC that explicitly contains R.", counter: "With R > 0 and current flowing, the resistor always dissipates I_rms²R > 0." },
    },
    rule: "Net X = X_L − X_C: X > 0 inductive (I lags V); X < 0 capacitive (I leads V); X = 0 resonant (in phase).",
  },
  "phy-p12-19": {
    trapPerOption: {
      B: { why: "Claims peak voltage cannot be determined from any waveform — false: a sine wave's peak is measurable (CRO/peak detector).", counter: "Peak is measurable; meters are calibrated in RMS for DC-equivalent heating, not because peak is unknowable." },
      C: { why: "States RMS > peak; for any non-constant waveform RMS ≤ peak, and for a sine V_rms = V₀/√2 < V₀.", counter: "Crest factor V₀/V_rms = √2 ≥ 1 for a sinusoid — RMS never exceeds peak." },
      D: { why: "Says AC never changes sign, contradicting 'alternating' (and would make its full-cycle mean non-zero).", counter: "AC reverses polarity each half-cycle; signed mean over a symmetric cycle is 0, while mean(i²) > 0." },
    },
    rule: "Symmetric AC has zero signed cycle mean but non-zero mean(i²); RMS = √mean(i²) expresses equal DC heating.",
  },
  "phy-p12-20": {
    trapPerOption: {
      A: { why: "Backwards energy claim: converting MORE energy into heat is what a series resistor does (wasted I²R).", counter: "A choke is chosen to waste LESS heat: X_L limits current by storing/returning magnetic energy." },
      B: { why: "A passive coil in series cannot raise the supply frequency set by the source.", counter: "Supply f stays fixed; the coil simply presents X_L = 2πfL at that frequency." },
      C: { why: "Equates winding resistance with X_L at all frequencies: R is fixed while X_L = 2πfL varies with f.", counter: "Ideally R ≈ 0 while X_L > 0 limits AC; resistance never 'automatically equals' X_L across frequencies." },
    },
    rule: "Choke limits AC via inductive reactance (phase-shifted energy storage) with ~0 ideal average power loss, unlike I²R resistor heating.",
  },
};
