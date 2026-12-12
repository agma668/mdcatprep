// Per-option distractor autopsies for Batch t5-batch5-depth (48 original items).
// Generated from the same records as the bank to lock trap letters to keys.

import type { DistractorAutopsy } from "./distractor-autopsies.ts"

export const BATCH5_OWN_DEPTH_AUTOPSIES: Record<string, DistractorAutopsy> = {
  "bio-b13-01": {
    "trapPerOption": {
      "A": {
        "why": "This reverses both the amount and the mechanical action of surfactant.",
        "counter": "Surfactant lowers surface tension and stabilises alveoli; excess does not cause neonatal RDS."
      },
      "C": {
        "why": "Alveoli are not airways supported by cartilage rings.",
        "counter": "Cartilage supports the trachea and bronchi, whereas surfactant stabilises alveoli."
      },
      "D": {
        "why": "Goblet cells do not line the gas-exchange surface and do not control surfactant tension.",
        "counter": "Type II pneumocytes secrete surfactant; alveoli lack a mucus-goblet-cell lining."
      }
    },
    "rule": "Alveolar surfactant lowers surface tension and prevents end-expiratory collapse."
  },
  "bio-b13-02": {
    "trapPerOption": {
      "B": {
        "why": "A relaxing diaphragm domes upward and reduces thoracic volume; it cannot inspire air this way.",
        "counter": "Inspiration begins with diaphragm contraction, increasing volume and lowering alveolar pressure."
      },
      "C": {
        "why": "Forced-expiration muscle actions do not expand the thorax during quiet inspiration.",
        "counter": "Quiet inspiration uses the diaphragm and external intercostals to enlarge the thorax."
      },
      "D": {
        "why": "Air flows down a pressure gradient; higher alveolar pressure drives expiration, not inspiration.",
        "counter": "Thoracic expansion transiently lowers alveolar pressure below atmospheric pressure."
      }
    },
    "rule": "Quiet inspiration: muscles contract → volume rises → alveolar pressure falls → air flows in."
  },
  "bio-b13-03": {
    "trapPerOption": {
      "A": {
        "why": "An active diaphragm contracts downward for inspiration; it does not relax by pulling ribs inward.",
        "counter": "Quiet expiration follows relaxation of inspiratory muscles and passive recoil."
      },
      "B": {
        "why": "Surfactant does not switch off and on with each breath to pump air.",
        "counter": "Surface tension contributes to recoil, but surfactant remains present throughout the cycle."
      },
      "D": {
        "why": "Alveolar gases move by diffusion and bulk flow, not active transport or a vacuum pump.",
        "counter": "Outward bulk flow occurs when alveolar pressure exceeds atmospheric pressure."
      }
    },
    "rule": "Quiet expiration is passive recoil: volume falls and alveolar pressure becomes positive."
  },
  "bio-b13-04": {
    "trapPerOption": {
      "A": {
        "why": "Respiratory gases cross the membrane without membrane pumps or direct ATP use.",
        "counter": "Oxygen and carbon dioxide diffuse passively down their partial-pressure gradients."
      },
      "B": {
        "why": "Osmosis describes water movement, and aquaporins are not the principal route for oxygen uptake.",
        "counter": "Each respiratory gas diffuses independently according to its partial-pressure difference."
      },
      "C": {
        "why": "The alveolar lining is not emptied into pulmonary capillaries during gas exchange.",
        "counter": "Gases cross the intact respiratory membrane; plasma does not bulk-flow into it."
      }
    },
    "rule": "Alveolar gas exchange is simple diffusion down separate partial-pressure gradients."
  },
  "bio-b13-05": {
    "trapPerOption": {
      "A": {
        "why": "Red cells do not oxidise CO₂ to CO, and carboxyhaemoglobin is not the main CO₂ carrier.",
        "counter": "Carbonic anhydrase hydrates CO₂ to carbonic acid, which dissociates to H⁺ and HCO₃⁻."
      },
      "B": {
        "why": "The enzyme acts on CO₂ and water, not haemoglobin, and the chloride shift is inward.",
        "counter": "HCO₃⁻ moves out in exchange for Cl⁻ entering to preserve electrical neutrality."
      },
      "D": {
        "why": "Most carbonic anhydrase is intracellular in red cells, and bicarbonate is transported in plasma.",
        "counter": "Red-cell enzyme accelerates the reaction; much of the resulting HCO₃⁻ travels in plasma."
      }
    },
    "rule": "Most CO₂ becomes HCO₃⁻ in RBCs; Hb buffers H⁺ and Cl⁻ shifts inward as HCO₃⁻ exits."
  },
  "bio-b13-06": {
    "trapPerOption": {
      "A": {
        "why": "A left shift favours loading, the opposite of what an exercising tissue needs.",
        "counter": "Increased CO₂, H⁺ and temperature shift the curve right to promote unloading."
      },
      "B": {
        "why": "Exercise changes affinity but does not abolish the sigmoid cooperative binding curve.",
        "counter": "The curve remains sigmoid; its position shifts rightward under metabolically active conditions."
      },
      "C": {
        "why": "Adult haemoglobin does not acquire extra subunits or permanent binding sites during exercise.",
        "counter": "A right shift changes O₂ affinity at a given PO₂, not the number of haem groups."
      }
    },
    "rule": "High CO₂/H⁺/temperature → right shift → easier O₂ unloading to active tissues."
  },
  "bio-b13-07": {
    "trapPerOption": {
      "B": {
        "why": "Carbon monoxide poisoning primarily targets haemoglobin, not plasma bicarbonate disposal.",
        "counter": "CO forms carboxyhaemoglobin and impairs both O₂ carrying capacity and unloading."
      },
      "C": {
        "why": "CO diffuses readily across intact alveoli; PO₂ can remain normal while content is low.",
        "counter": "Arterial PO₂ measures dissolved O₂, whereas carboxyhaemoglobin lowers blood O₂ content."
      },
      "D": {
        "why": "Oxidation to methaemoglobin is a different disorder, not CO's principal action.",
        "counter": "CO binds reversibly but very strongly to Fe²⁺ haem sites and alters the other sites' affinity."
      }
    },
    "rule": "Normal PaO₂ does not exclude CO poisoning: O₂ content and unloading can both be severely reduced."
  },
  "bio-b13-08": {
    "trapPerOption": {
      "A": {
        "why": "Stretch-receptor reflexes involve neural pathways and tend to inhibit inspiration, not drive breath-hold recovery this way.",
        "counter": "CO₂-sensitive chemoreflexes act through medullary respiratory networks and motor neurones."
      },
      "C": {
        "why": "The SA node paces the heart and is neither a respiratory chemoreceptor nor a phrenic controller.",
        "counter": "Medullary respiratory centres generate rhythmic output carried to the diaphragm by phrenic nerves."
      },
      "D": {
        "why": "Rising CO₂/H⁺ stimulates ventilation, and CO₂ carriage is not carboxyhaemoglobin.",
        "counter": "The negative-feedback response to CO₂ retention is increased alveolar ventilation."
      }
    },
    "rule": "CO₂ retention → chemoreceptors + medulla → stronger respiratory motor output → CO₂ removal."
  },
  "bio-b13-09": {
    "trapPerOption": {
      "A": {
        "why": "Septal destruction removes surface area and elastic support rather than increasing either.",
        "counter": "Emphysema reduces diffusion capacity and promotes expiratory air trapping."
      },
      "B": {
        "why": "Emphysema is primarily a distal lung/alveolar-wall disease, not isolated tracheal cartilage loss.",
        "counter": "Destroyed alveolar septa lower both exchange area and elastic recoil."
      },
      "C": {
        "why": "Emphysema does not transform alveoli into ciliated airways or simply increase surfactant.",
        "counter": "Its key defects are enlarged distal air spaces, lost septa and reduced elastic recoil."
      }
    },
    "rule": "Emphysema = fewer exchange surfaces + less elastic recoil + expiratory air trapping."
  },
  "bio-b13-10": {
    "trapPerOption": {
      "A": {
        "why": "That definition describes inspiratory reserve volume, which spirometry can record.",
        "counter": "Residual volume stays inside the lungs after a maximal expiration."
      },
      "B": {
        "why": "That describes pulse oximetry, not volume-based spirometry.",
        "counter": "Spirometry records mobilised air volumes; residual gas never enters the device."
      },
      "D": {
        "why": "That arithmetic is physiologically meaningless; vital capacity itself excludes residual volume.",
        "counter": "Residual volume requires an indirect method such as gas dilution or body plethysmography."
      }
    },
    "rule": "A simple spirometer cannot directly measure residual volume or any capacity containing it."
  },
  "bio-b13-11": {
    "trapPerOption": {
      "A": {
        "why": "This multiplies dead-space volume by frequency (150 × 12), not fresh alveolar ventilation.",
        "counter": "Subtract dead space from each tidal breath before multiplying by frequency."
      },
      "C": {
        "why": "This uses 500 − 150 incorrectly as though dead space were 100 cm³.",
        "counter": "Each breath delivers 500 − 150 = 350 cm³ of fresh air to alveoli."
      },
      "D": {
        "why": "This is total minute ventilation (500 × 12), including air that fills dead space.",
        "counter": "Dead-space ventilation is 1,800; subtract it from 6,000 to get 4,200 cm³ min⁻¹."
      }
    },
    "rule": "Alveolar ventilation = (tidal volume − dead-space volume) × breathing frequency."
  },
  "bio-b13-12": {
    "trapPerOption": {
      "B": {
        "why": "Only the embolised region loses perfusion; the airway-narrowed region still receives blood.",
        "counter": "Low ventilation with perfusion lowers V/Q, whereas ventilation without perfusion raises V/Q."
      },
      "C": {
        "why": "This interchanges ventilation and perfusion defects in the two regions.",
        "counter": "An airway defect limits V (numerator); an embolus limits Q (denominator)."
      },
      "D": {
        "why": "Regional compensation is incomplete; these focal defects create mismatch before or despite compensation.",
        "counter": "V/Q mismatch means regional ventilation and blood flow are no longer matched."
      }
    },
    "rule": "Airway obstruction lowers V/Q; vascular obstruction raises V/Q toward dead-space behaviour."
  },
  "phy-p02-01": {
    "trapPerOption": {
      "A": {
        "why": "This uses m(g − a), which applies to downward acceleration of the lift.",
        "counter": "Upward acceleration requires an upward net force, so N = m(g + a) = 720 N."
      },
      "B": {
        "why": "This is the stationary or constant-velocity reading mg, with the lift's acceleration ignored.",
        "counter": "With upward acceleration, N − mg = ma, so the normal force exceeds weight."
      },
      "D": {
        "why": "This is only ma, the net upward force, rather than the total upward scale force.",
        "counter": "The scale must both support weight mg and provide the upward net force ma."
      }
    },
    "rule": "Lift accelerating upward: scale force N = m(g + a), not mg or ma alone."
  },
  "phy-p02-02": {
    "trapPerOption": {
      "A": {
        "why": "This corresponds to an impulse of 12 N s, only half the triangular force–time graph area.",
        "counter": "Impulse is ½ × 4.0 × 12 = 24 N s; dividing by 3.0 kg gives 8.0 m s⁻¹."
      },
      "B": {
        "why": "This does not follow from the triangular impulse divided by the given mass.",
        "counter": "Use Δp = area under the F–t graph, not the peak force divided by mass."
      },
      "C": {
        "why": "This uses the full rectangular area 12 × 4 = 48 N s instead of the triangle's area.",
        "counter": "A linear ramp from zero has average force 6 N, so impulse is 24 N s."
      }
    },
    "rule": "For a varying force, impulse is F–t graph area; use average force for a linear ramp."
  },
  "phy-p02-03": {
    "trapPerOption": {
      "B": {
        "why": "The third law holds during accelerated motion as well as equilibrium.",
        "counter": "Equal interaction forces act on different bodies and never cancel in one free-body diagram."
      },
      "C": {
        "why": "Acceleration does not make a third-law interaction pair unequal in magnitude.",
        "counter": "The two contact forces remain equal and opposite; unequal net forces act on each separate body."
      },
      "D": {
        "why": "Ground friction enables forward motion but does not eliminate the horse–cart interaction.",
        "counter": "Both interaction forces persist; ground forces determine the motion of horse and cart system."
      }
    },
    "rule": "Third-law pairs act on different objects; draw each object's free-body diagram separately."
  },
  "phy-p02-04": {
    "trapPerOption": {
      "A": {
        "why": "This assigns more kinetic energy to the heavier fragment despite equal momentum magnitudes.",
        "counter": "For equal |p|, K = p²/(2m), so the lighter fragment carries more kinetic energy."
      },
      "C": {
        "why": "Equal momentum does not imply equal kinetic energy when masses differ.",
        "counter": "Their speeds differ threefold; evaluating ½mv² gives a 3:1 energy ratio."
      },
      "D": {
        "why": "This squares the speed ratio while forgetting that the heavier mass is also three times larger.",
        "counter": "K_light/K_heavy = [m(3v)²]/[3m·v²] = 3, not 9."
      }
    },
    "rule": "In a two-body explosion from rest, momenta match in magnitude but K = p²/(2m) favours the lighter fragment."
  },
  "phy-p02-05": {
    "trapPerOption": {
      "A": {
        "why": "Initial momentum cannot be cancelled without an impulse from some interaction.",
        "counter": "The passenger still undergoes the same Δp; the airbag spreads the impulse over more time."
      },
      "B": {
        "why": "Safety equipment does not change a passenger's inertial mass.",
        "counter": "Force falls because F_avg = Δp/Δt and Δt increases, not because mass changes."
      },
      "D": {
        "why": "The passenger is brought to rest; increasing final speed would worsen the collision.",
        "counter": "Both stopping methods remove the initial momentum, but the gentler one lowers peak force."
      }
    },
    "rule": "Same Δp over a longer Δt means a smaller average stopping force."
  },
  "phy-p02-06": {
    "trapPerOption": {
      "A": {
        "why": "This is the final kinetic energy of the combined 6.0 kg trolley, not the energy lost.",
        "counter": "Final speed is 2.0 m s⁻¹ and final K is 12 J; subtract it from initial K."
      },
      "B": {
        "why": "This would correspond to retaining half the initial kinetic energy, which does not satisfy momentum conservation here.",
        "counter": "The initial K is 36 J and the stuck pair retains 12 J, so 24 J is transformed."
      },
      "C": {
        "why": "This is the entire initial kinetic energy and would imply that the combined trolley stops.",
        "counter": "Momentum conservation requires motion at 2.0 m s⁻¹, so not all kinetic energy is lost."
      }
    },
    "rule": "For a perfectly inelastic collision, conserve momentum first, then compare kinetic energies."
  },
  "phy-p02-07": {
    "trapPerOption": {
      "B": {
        "why": "Velocity exchange occurs for equal masses, not for masses of 4 kg and 1 kg.",
        "counter": "Unequal-mass elastic formulas give +3.6 and +9.6 m s⁻¹."
      },
      "C": {
        "why": "Although the target moves forward, this pair conserves neither the stated momentum nor kinetic energy.",
        "counter": "Initial momentum is 24 kg m s⁻¹; the proposed final momentum is only 16 kg m s⁻¹."
      },
      "D": {
        "why": "A common final velocity describes a perfectly inelastic collision, not a perfectly elastic one.",
        "counter": "Elastic spheres separate with relative speed of separation equal to approach speed."
      }
    },
    "rule": "In 1-D elastic collisions, both momentum and kinetic energy—and relative separation speed—must check out."
  },
  "phy-p02-08": {
    "trapPerOption": {
      "A": {
        "why": "A stationary wall can exert a large force; its motion is not required to change the ball's momentum.",
        "counter": "Impulse on the ball equals its momentum change, which is nonzero in both cases."
      },
      "C": {
        "why": "This ignores the reversal of momentum direction during rebound.",
        "counter": "Stopping gives |Δp| = mv, whereas rebound from +v to −v gives 2mv."
      },
      "D": {
        "why": "Energy loss does not determine impulse; momentum is a signed vector.",
        "counter": "Reversal adds the removed incoming momentum and the acquired outgoing momentum."
      }
    },
    "rule": "Impulse is vector momentum change: reversing velocity from +v to −v gives |Δp| = 2mv."
  },
  "phy-p02-09": {
    "trapPerOption": {
      "A": {
        "why": "This divides by the 4 kg table block alone and treats tension as the full hanging weight.",
        "counter": "The driving weight acts on total mass 5 kg; the hanging block accelerates, so T < mg."
      },
      "B": {
        "why": "Neither value follows from the two linked equations of motion.",
        "counter": "Use a = m_h g/(m_table + m_h) = 2.0 m s⁻², then T = m_table a = 8.0 N."
      },
      "C": {
        "why": "Free-fall values require the string to be slack or cut, but the string remains taut.",
        "counter": "Tension accelerates the table block and reduces the hanging block's acceleration below g."
      }
    },
    "rule": "Linked blocks share acceleration magnitude; solve both free-body diagrams consistently."
  },
  "phy-p02-10": {
    "trapPerOption": {
      "A": {
        "why": "Equal speed does not fix the vertical component u sin θ, which controls time and height.",
        "counter": "The 60° launch has the larger vertical component and therefore stays higher for longer."
      },
      "B": {
        "why": "Range on level ground is proportional to sin 2θ, which is identical at 30° and 60°.",
        "counter": "Complementary launch angles give equal range; the steeper launch has greater height."
      },
      "D": {
        "why": "Both claims contradict the complementary-angle range relation and vertical time relation.",
        "counter": "Use R = u²sin2θ/g, T = 2u sinθ/g and H = u²sin²θ/(2g)."
      }
    },
    "rule": "Complementary angles give equal level-ground range; steeper launch increases T as sinθ and H as sin²θ."
  },
  "phy-p02-11": {
    "trapPerOption": {
      "A": {
        "why": "This incorrectly applies energy conservation across the inelastic impact using the bullet's entire initial kinetic energy.",
        "counter": "Mechanical energy is conserved only during the swing, after momentum sets the post-impact speed."
      },
      "C": {
        "why": "This is four times the height obtained from the conserved post-collision momentum.",
        "counter": "The combined speed is 1.0 m s⁻¹, so h = v²/(2g) = 0.050 m."
      },
      "D": {
        "why": "This is ten times the correct height and would require a post-impact speed above 3 m s⁻¹.",
        "counter": "Use bullet momentum 2.0 kg m s⁻¹ and total mass 2.00 kg to obtain v = 1.0 m s⁻¹."
      }
    },
    "rule": "Ballistic pendulum: conserve momentum for impact, then mechanical energy for the swing."
  },
  "phy-p02-12": {
    "trapPerOption": {
      "B": {
        "why": "This adds to the first two momenta instead of cancelling their vector sum.",
        "counter": "The third momentum must be (−4.0, −3.0) kg m s⁻¹ so total momentum stays zero."
      },
      "C": {
        "why": "Momentum is a vector and must be divided by the third fragment's mass.",
        "counter": "Balance x and y components separately; the resultant magnitude is √(4² + 3²) = 5."
      },
      "D": {
        "why": "The north component has the wrong sign and the magnitudes do not cancel either initial fragment momentum.",
        "counter": "Third-piece components are −(0.5×8)/1 = −4 and −(0.5×6)/1 = −3 m s⁻¹."
      }
    },
    "rule": "Explosions conserve vector momentum component by component, even when fragments separate in two dimensions."
  },
  "phy-p09-01": {
    "trapPerOption": {
      "A": {
        "why": "This treats stretching like cutting the wire in half and ignores the reduced cross-section.",
        "counter": "Length doubles while area halves, so R = ρL/A increases fourfold."
      },
      "B": {
        "why": "Although resistivity stays constant, the wire's geometric dimensions have changed.",
        "counter": "Resistance depends on both L/A and ρ; constant ρ does not mean constant R."
      },
      "C": {
        "why": "This accounts only for doubled length and assumes the cross-sectional area stays unchanged.",
        "counter": "Constant volume requires A to halve when L doubles, giving R′ = 4R."
      }
    },
    "rule": "Uniform stretching at constant volume: L doubles and A halves, so resistance quadruples."
  },
  "phy-p09-02": {
    "trapPerOption": {
      "B": {
        "why": "This adds α itself as ohms and ignores both R₀ and the 50 °C temperature rise.",
        "counter": "The increase is R₀αΔT = 20 × 0.004 × 50 = 4.0 Ω."
      },
      "C": {
        "why": "This uses only half the required temperature rise or fractional increase.",
        "counter": "The fractional increase is αΔT = 0.0040 × 50 = 0.20, a 20% rise."
      },
      "D": {
        "why": "This multiplies by (1 + αΔT) incorrectly as though the fractional rise were 2 rather than 0.20.",
        "counter": "R = R₀(1 + 0.20) = 1.20 × 20.0 = 24.0 Ω."
      }
    },
    "rule": "Linear metal heating: ΔR/R₀ = αΔT; calculate the fractional increase first."
  },
  "phy-p09-03": {
    "trapPerOption": {
      "A": {
        "why": "Heating increases lattice vibration in metals and does not freeze ionic motion.",
        "counter": "The thermistor's negative temperature coefficient comes mainly from increased carrier density."
      },
      "C": {
        "why": "A large current rise contradicts constant resistance, and thermal expansion is not the mechanism.",
        "counter": "Semiconductor conductivity rises strongly with temperature as more carriers become available."
      },
      "D": {
        "why": "Thermal excitation creates mobile electron–hole carriers; it does not strip every electron away.",
        "counter": "More thermally generated carriers reduce resistivity and increase current at fixed voltage."
      }
    },
    "rule": "NTC thermistor: heating increases semiconductor carrier density, lowering resistance."
  },
  "phy-p09-04": {
    "trapPerOption": {
      "A": {
        "why": "This divides emf by the external load alone and assumes an ideal zero-internal-resistance source.",
        "counter": "Total resistance is 6.0 Ω, so I = 2.0 A and the internal drop lowers terminal voltage."
      },
      "B": {
        "why": "The current is right, but a discharging real cell cannot maintain terminal voltage equal to emf under load.",
        "counter": "Terminal voltage V = ε − Ir = 12 − 2(1) = 10 V."
      },
      "D": {
        "why": "This interchanges the roles of voltage and resistance and does not satisfy Ohm's law for the circuit.",
        "counter": "Use I = ε/(R + r) and V = IR for the external load."
      }
    },
    "rule": "Discharging cell: I = ε/(R + r) and terminal V = ε − Ir = IR."
  },
  "phy-p09-05": {
    "trapPerOption": {
      "B": {
        "why": "A short circuit gives maximum current but zero load voltage and zero power in the external resistor.",
        "counter": "Maximum external power occurs at R = r, not at R = 0."
      },
      "C": {
        "why": "At R = 6 Ω the source is above its matched-load condition and load power is below the maximum.",
        "counter": "Matching R = r = 3 Ω gives I = 2 A and P = I²R = 12 W."
      },
      "D": {
        "why": "Opening the circuit drives current and external power toward zero.",
        "counter": "External power peaks at an intermediate matched load, then falls for larger R."
      }
    },
    "rule": "Maximum power transfer to a variable load occurs at R = r; P_max = ε²/(4r)."
  },
  "phy-p09-06": {
    "trapPerOption": {
      "A": {
        "why": "The first terminal voltage is 4 V, but the second is 5 V; an ideal cell cannot show both.",
        "counter": "Changing terminal voltage under different currents is evidence of internal resistance."
      },
      "B": {
        "why": "This pair gives only 1.6 A with a 2 Ω load, not the measured 2.0 A.",
        "counter": "Both observations must satisfy ε = I(R + r); solving them gives 6 V and 1 Ω."
      },
      "C": {
        "why": "This satisfies neither current–load pair simultaneously.",
        "counter": "Use V₁ = 4 V, V₂ = 5 V and ΔV = −rΔI to find r = 1 Ω first."
      }
    },
    "rule": "Two load tests determine a real source: set ε = I₁(R₁ + r) = I₂(R₂ + r)."
  },
  "phy-p09-07": {
    "trapPerOption": {
      "A": {
        "why": "Doubling only counts the two branches without accounting for each branch receiving the full supply voltage.",
        "counter": "P_series = V²/(2R), whereas P_parallel = 2V²/R, a factor of four."
      },
      "C": {
        "why": "At fixed voltage, power depends on equivalent resistance, which changes with topology.",
        "counter": "Series gives 2R but parallel gives R/2, so equivalent resistance changes fourfold."
      },
      "D": {
        "why": "At fixed voltage the larger series resistance reduces, rather than increases, total power.",
        "counter": "With fixed V, P = V²/R_eq; the smaller parallel resistance draws more total power."
      }
    },
    "rule": "Across a fixed voltage source, compare P = V²/R_eq; parallel identical resistors draw 4× series power."
  },
  "phy-p09-08": {
    "trapPerOption": {
      "A": {
        "why": "A non-ohmic device still has a finite static voltage-to-current ratio at each operating point.",
        "counter": "The lamp's static resistance is V₁/I₁; curvature only makes it operating-point dependent."
      },
      "B": {
        "why": "Slope has units of conductance or its reciprocal resistance; power is a coordinate product.",
        "counter": "Do not confuse the rectangle V₁I₁ with the local tangent slope dI/dV."
      },
      "D": {
        "why": "For an ideal ohmic straight line through the origin, the two quantities are actually equal.",
        "counter": "Their difference arises specifically from non-linearity of the heated filament's characteristic."
      }
    },
    "rule": "Non-linear I–V curve: static R = V/I uses origin-to-point chord; dynamic r = dV/dI uses tangent."
  },
  "phy-p09-09": {
    "trapPerOption": {
      "A": {
        "why": "Those are the values for the two cells connected in series aiding, not parallel.",
        "counter": "Identical parallel cells retain the same emf and halve the effective internal resistance."
      },
      "B": {
        "why": "The parallel combination does not add emfs when like terminals are joined.",
        "counter": "Both branches hold the same terminal voltage, so equivalent emf remains 1.5 V."
      },
      "C": {
        "why": "Neither averaging emf nor adding internal resistance describes identical parallel branches.",
        "counter": "Use E_eq = E and 1/r_eq = 1/r + 1/r for two matched cells."
      }
    },
    "rule": "Identical cells in parallel: same emf, lower internal resistance; series aiding adds emf."
  },
  "phy-p09-10": {
    "trapPerOption": {
      "A": {
        "why": "Maximum current occurs at minimum R, and efficiency at R = r is only 50%, not its upper trend.",
        "counter": "Only load power is maximised at matching; current decreases and efficiency increases with R."
      },
      "C": {
        "why": "Increasing total resistance R + r cannot increase current from a fixed-emf source.",
        "counter": "I = ε/(R + r) falls, while efficiency R/(R + r) approaches 100% at very large R."
      },
      "D": {
        "why": "High efficiency does not mean high power when current becomes vanishingly small.",
        "counter": "As R → ∞, P_load = ε²R/(R + r)² → 0 despite η → 1."
      }
    },
    "rule": "Do not conflate maximum load power (R = r, η = 50%) with maximum efficiency (large R, tiny power)."
  },
  "phy-p09-11": {
    "trapPerOption": {
      "A": {
        "why": "This underestimates the parallel-section voltage and mishandles the branch power relation.",
        "counter": "The parallel section has 6.0 V across it, giving 1.0 A in 6 Ω and 2.0 A in 3 Ω."
      },
      "B": {
        "why": "The 3 Ω branch—not the 6 Ω branch—carries 2 A; using 2 A for both also doubles total current incorrectly.",
        "counter": "Branch currents add to 3.0 A total, and P₃ = I₃²R₃ = 2² × 3 = 12 W."
      },
      "D": {
        "why": "Three amperes is the supply and series-resistor current, not the current through either parallel branch.",
        "counter": "Total current splits in inverse proportion to branch resistance: 1 A through 6 Ω and 2 A through 3 Ω."
      }
    },
    "rule": "Infer r from open/short-circuit data, reduce the network, then split branch currents."
  },
  "phy-p09-12": {
    "trapPerOption": {
      "B": {
        "why": "This makes the negative temperature change far too small to cancel the metal resistor's positive change.",
        "counter": "Cancellation requires R₁α₁ + R₂α₂ = 0, so R₂ must be much larger."
      },
      "C": {
        "why": "At 40 Ω, the negative slope is only 0.020 Ω °C⁻¹ versus +0.080 Ω °C⁻¹ for the metal.",
        "counter": "Equal and opposite temperature slopes require R₂ = 0.080/0.00050 = 160 Ω."
      },
      "D": {
        "why": "This overcompensates: its negative slope is five times the positive slope that needs cancellation.",
        "counter": "Use magnitudes of α, not the resistance ratio alone, to balance dR_total/dT."
      }
    },
    "rule": "Temperature-compensated series pair: R₁α₁ + R₂α₂ = 0 at the reference temperature."
  },
  "phy-p16-01": {
    "trapPerOption": {
      "B": {
        "why": "Those changes (ΔA = −4, ΔZ = −2) describe α emission, not β⁻ followed by γ.",
        "counter": "β⁻ leaves A at 60 and raises Z from 27 to 28; γ changes neither."
      },
      "C": {
        "why": "Lowering Z by one with A unchanged corresponds to β⁺ emission or electron capture, not β⁻.",
        "counter": "In β⁻ decay a neutron becomes a proton, increasing atomic number by one."
      },
      "D": {
        "why": "This ignores the change of nuclear species during β⁻ decay; only the γ step leaves A and Z unchanged.",
        "counter": "The intermediate daughter after β⁻ emission already has Z = 28 and A = 60."
      }
    },
    "rule": "β⁻: A unchanged, Z + 1; γ: both A and Z unchanged."
  },
  "phy-p16-02": {
    "trapPerOption": {
      "A": {
        "why": "This reverses the direct dependence of activity on λ and the inverse dependence of half-life on λ.",
        "counter": "A = λN and T₁/₂ = ln2/λ, so larger λ means larger initial activity but shorter half-life."
      },
      "C": {
        "why": "The activity ratio is correct, but half-life is inversely—not directly—proportional to decay constant.",
        "counter": "Quadrupling λ quarters the half-life while quadrupling activity for the same N."
      },
      "D": {
        "why": "Equal nuclei numbers do not imply equal activities when decay constants differ.",
        "counter": "Initial activity is λN, so the sample with fourfold λ is initially four times as active."
      }
    },
    "rule": "At fixed N, activity scales with λ; half-life scales inversely with λ."
  },
  "phy-p16-03": {
    "trapPerOption": {
      "A": {
        "why": "This would require six half-lives in 90 min, whereas background-corrected counts fall by only a factor of eight.",
        "counter": "Net counts drop from 480 to 60, so 90 min contains three, not six, half-lives."
      },
      "B": {
        "why": "This divides 90 min by four after treating 100/520 as though no background correction were needed.",
        "counter": "Always subtract background before finding how many halvings occurred."
      },
      "D": {
        "why": "This corresponds to only two half-lives in 90 min, which would leave 120 net counts min⁻¹ rather than 60.",
        "counter": "Three net-count halvings (480 → 240 → 120 → 60) require T₁/₂ = 90/3 = 30 min."
      }
    },
    "rule": "Correct count rates for background before applying A = A₀(1/2)^(t/T₁/₂)."
  },
  "phy-p16-04": {
    "trapPerOption": {
      "A": {
        "why": "Fission and fusion conserve total nucleon number apart from explicitly emitted particles; nucleons are not simply destroyed.",
        "counter": "Energy comes from increased binding per nucleon and reduced total rest mass, not nucleon annihilation."
      },
      "B": {
        "why": "Zero binding energy would mean completely separated nucleons, the least bound state.",
        "counter": "Tightly bound products have larger positive binding energy and lower total rest energy."
      },
      "C": {
        "why": "Moving toward weaker binding would absorb energy rather than release it.",
        "counter": "Energy release corresponds to movement toward the iron–nickel peak of the binding-energy curve."
      }
    },
    "rule": "Both fission and fusion release energy by moving products toward greater binding energy per nucleon."
  },
  "phy-p16-05": {
    "trapPerOption": {
      "B": {
        "why": "This multiplies energy by mass instead of dividing energy absorbed per kilogram.",
        "counter": "Absorbed dose is D = E/m = 0.50/0.20 = 2.5 J kg⁻¹."
      },
      "C": {
        "why": "This computes mass divided by energy, the reciprocal of the required dose.",
        "counter": "One gray is 1 J kg⁻¹, so divide joules by kilograms."
      },
      "D": {
        "why": "This uses 0.20/0.50 incorrectly inverted and scaled rather than E/m.",
        "counter": "With 0.50 J spread over 0.20 kg, each kilogram corresponds to 2.5 J."
      }
    },
    "rule": "Gray = absorbed joules per kilogram; Bq = decays per second; Sv = weighted biological dose."
  },
  "phy-p16-06": {
    "trapPerOption": {
      "A": {
        "why": "A nucleus does not accumulate decay credit or become old like a macroscopic object.",
        "counter": "Each surviving identical nucleus has the same λ and therefore the same next-minute decay probability."
      },
      "B": {
        "why": "Both nuclei are the same unstable isotope, and no individual decay time is certain.",
        "counter": "Only statistical behaviour over many nuclei is predictable, not which individual nucleus decays first."
      },
      "C": {
        "why": "Decay is a continuous random process; half-life is a population timescale, not a waiting timer per nucleus.",
        "counter": "For small Δt, each nucleus has approximate decay probability λΔt right now."
      }
    },
    "rule": "Surviving radioactive nuclei are memoryless: same isotope and λ means same decay probability next interval."
  },
  "phy-p16-07": {
    "trapPerOption": {
      "A": {
        "why": "This accounts for only two α emissions instead of all four.",
        "counter": "Four α particles remove 16 nucleons and 8 protons; two β⁻ then add 2 to Z."
      },
      "C": {
        "why": "The mass number is right, but this omits the +2 change from the two β⁻ decays.",
        "counter": "Z_final = 90 − 4(2) + 2(1) = 84."
      },
      "D": {
        "why": "β⁻ leaves A unchanged, but each α emission reduces A by four.",
        "counter": "A_final = 232 − 4(4) = 216 while Z changes from both α and β⁻ emissions."
      }
    },
    "rule": "Sum decay changes: nα gives ΔA = −4n, ΔZ = −2n; each β⁻ adds +1 to Z only."
  },
  "phy-p16-08": {
    "trapPerOption": {
      "A": {
        "why": "Alpha particles have very short tissue range and deposit energy locally instead of escaping for a camera.",
        "counter": "Diagnostic imaging relies on penetrating γ photons, not externally detected α particles."
      },
      "B": {
        "why": "A non-decaying source would not emit the required imaging photons and could retain radioactivity indefinitely.",
        "counter": "Tc-99m's roughly 6-hour half-life gives useful photon emission followed by rapid activity decay."
      },
      "D": {
        "why": "A gamma camera detects γ photons; Tc-99m is valued for its isomeric γ transition.",
        "counter": "The ‘m’ denotes a metastable excited nuclear state that de-excites by γ emission."
      }
    },
    "rule": "Diagnostic tracer: escaping γ photons + suitable short half-life; therapy often exploits local ionisation."
  },
  "phy-p16-09": {
    "trapPerOption": {
      "A": {
        "why": "Moving only 1.5 times farther gives D/(1.5)² = 4D/9, not D/9.",
        "counter": "For dose rate to fall ninefold, distance must increase threefold."
      },
      "B": {
        "why": "Moving much closer dramatically increases exposure rather than reducing it.",
        "counter": "Inverse-square protection requires moving away from the source, from 1 m to 3 m."
      },
      "C": {
        "why": "At nine times the distance, inverse-square spreading would reduce dose rate to D/81.",
        "counter": "Set D′/D = (r/r′)² = 1/9, giving r′ = 3r = 3.0 m."
      }
    },
    "rule": "Point-source γ dose rate follows inverse square: ninefold reduction needs threefold distance."
  },
  "phy-p16-10": {
    "trapPerOption": {
      "A": {
        "why": "A neutron would conserve A (14 + 4 = 17 + 1) but leave total Z = 9 versus product Z = 8.",
        "counter": "Both A and Z must balance; X needs A = 1 and Z = 1."
      },
      "C": {
        "why": "An α particle would require total product A = 21 and Z = 10, exceeding the reactant totals.",
        "counter": "Reactants supply A = 18 and Z = 9; after oxygen-17 only A = 1, Z = 1 remain."
      },
      "D": {
        "why": "An electron cannot supply the missing mass number of one and would give the wrong charge balance.",
        "counter": "The emitted particle is a hydrogen-1 nucleus, a proton."
      }
    },
    "rule": "Balance both A and Z on both sides of every nuclear equation."
  },
  "phy-p16-11": {
    "trapPerOption": {
      "A": {
        "why": "The absorbed dose is correct, but treating all radiation as w_R = 1 ignores the α particles' greater biological weighting.",
        "counter": "Apply w_R = 20 to the α absorbed dose before adding the γ equivalent dose."
      },
      "B": {
        "why": "This multiplies the entire mixed-radiation absorbed dose by 20 instead of weighting only the α component.",
        "counter": "Only the 0.040 Gy α dose gets factor 20; the 0.060 Gy γ dose has factor 1."
      },
      "D": {
        "why": "This interchanges absorbed and equivalent dose by applying radiation weighting to the gray value itself.",
        "counter": "Unweighted energy per mass gives 0.10 Gy; weighted components give 0.80 + 0.06 = 0.86 Sv."
      }
    },
    "rule": "Mixed radiation: sum unweighted E/m in Gy, then weight each component's Gy by its own w_R for Sv."
  },
  "phy-p16-12": {
    "trapPerOption": {
      "B": {
        "why": "This is only the combined binding energy of the two deuterons, not the gain on forming helium-4.",
        "counter": "Energy released is final total binding minus initial total binding: 28.3 − 4.4 MeV."
      },
      "C": {
        "why": "This subtracts only one deuteron's 2.2 MeV binding energy although two deuterons react.",
        "counter": "Subtract 2 × 2.2 = 4.4 MeV from 28.3 MeV to obtain 23.9 MeV."
      },
      "D": {
        "why": "This treats the two initial deuterons as unbound free nucleons and ignores their existing binding.",
        "counter": "The reactants are already bound by 4.4 MeV total, so the net gain is smaller than 28.3 MeV."
      }
    },
    "rule": "Reaction Q from binding energies = total binding of products − total binding of reactants."
  }
}
