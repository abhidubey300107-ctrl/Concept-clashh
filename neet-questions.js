/* Concept Clash — curated NEET UG seed questions keyed by syllabus chapter id.
   Format per item: [id, question, [options], answerIndex, explanation, difficulty, topic]
   These are merged with the original questions.js bank by question-db.js. */
(function () {
  'use strict';
  const RAW = {
    'phy11-units': [
      ['n-units-1', 'Which of the following has the same dimensions as Planck constant (h)?', ['Angular momentum', 'Linear momentum', 'Kinetic energy', 'Impulse'], 0, 'The unit of h is J·s = kg m² s⁻¹, which is the dimension of angular momentum (M L² T⁻¹).', 'easy', 'Dimensional analysis'],
      ['n-units-2', 'A quantity is given by P = a³b² / (c√d). If percentage errors in a, b, c and d are 1%, 2%, 3% and 4%, maximum percentage error in P is:', ['12%', '10%', '14%', '7%'], 0, 'Maximum percentage error = 3(1%) + 2(2%) + 3% + ½(4%) = 3 + 4 + 3 + 2 = 12%.', 'medium', 'Errors in measurement'],
      ['n-units-3', 'The number of significant figures in 0.00250 is:', ['2', '3', '4', '5'], 1, 'Leading zeros are not significant; the digits 2, 5 and the trailing zero after the decimal are significant, giving 3 significant figures.', 'easy', 'Significant figures']
    ],
    'phy11-motion-straight': [
      ['n-motion-1', 'A ball is thrown vertically upward. At the highest point of its path, its acceleration is:', ['Zero', '9.8 m/s² downward', '9.8 m/s² upward', 'Equal to its initial velocity'], 1, 'Gravity acts throughout the motion including the highest point, so acceleration remains g = 9.8 m/s² downward while velocity becomes zero.', 'easy', 'Free fall'],
      ['n-motion-2', 'The position of a particle is x = 4t² + 2t (SI units). Its velocity at t = 2 s is:', ['16 m/s', '18 m/s', '20 m/s', '8 m/s'], 1, 'v = dx/dt = 8t + 2. At t = 2 s, v = 8(2) + 2 = 18 m/s.', 'medium', 'Calculus in kinematics'],
      ['n-motion-3', 'A body starts from rest with uniform acceleration. The ratio of distances covered in the 1st, 2nd and 3rd seconds is:', ['1 : 2 : 3', '1 : 4 : 9', '1 : 3 : 5', '1 : 1 : 1'], 2, 'Distance in the nth second from rest is proportional to (2n − 1), giving 1 : 3 : 5.', 'medium', 'Uniform acceleration']
    ],
    'phy-kin': [
      ['n-kin-1', 'For a projectile launched with speed u, the maximum horizontal range (neglecting air resistance) is:', ['u²/(2g)', 'u²/g', '2u²/g', 'u²/(4g)'], 1, 'R = u² sin 2θ / g is maximum at θ = 45°, giving Rmax = u²/g.', 'easy', 'Projectile motion'],
      ['n-kin-2', 'Two vectors have magnitudes 3 units and 4 units. Which of the following cannot be the magnitude of their resultant?', ['1 unit', '3 units', '5 units', '8 units'], 3, 'The resultant magnitude must lie between |4 − 3| = 1 and 4 + 3 = 7 units, so 8 units is impossible.', 'easy', 'Vector addition'],
      ['n-kin-3', 'For a particle in uniform circular motion, which statement is correct?', ['Speed and velocity both remain constant', 'Acceleration is zero', 'Acceleration is directed towards the centre and perpendicular to velocity', 'Acceleration is directed along velocity'], 2, 'Speed stays constant but velocity changes direction; the centripetal acceleration is always perpendicular to velocity and points to the centre.', 'medium', 'Uniform circular motion']
    ],
    'phy11-laws-motion': [
      ['n-laws-1', 'A person of mass m stands in a lift accelerating upward with acceleration a. The apparent weight (normal reaction) is:', ['mg', 'm(g − a)', 'm(g + a)', 'Zero'], 2, 'In the frame of the lift, pseudo-force ma acts downward, so normal reaction N = mg + ma = m(g + a).', 'easy', 'Lift / pseudo-force'],
      ['n-laws-2', 'A 2 kg ball striking a wall normally at 10 m/s rebounds normally with 10 m/s. The magnitude of impulse imparted to the ball is:', ['0', '10 kg m/s', '20 kg m/s', '40 kg m/s'], 3, 'Taking toward the wall as positive: Δp = m(vf − vi) = 2(−10 − 10) = −40 kg m/s. Impulse magnitude is 40 kg m/s.', 'medium', 'Impulse'],
      ['n-laws-3', 'For a vehicle to negotiate a banked frictionless circular curve of radius r with speed v, the banking angle θ satisfies:', ['tan θ = v²/(rg)', 'tan θ = rg/v²', 'tan θ = v/(rg)', 'tan θ = rv²/g'], 0, 'Balancing normal reaction and weight gives tan θ = v²/(rg).', 'medium', 'Circular motion on roads']
    ],
    'phy11-work-energy': [
      ['n-work-1', 'The work done by the centripetal force on a particle moving uniformly in a circle is:', ['Positive', 'Negative', 'Zero', 'Equal to its kinetic energy'], 2, 'Centripetal force is always perpendicular to displacement, so W = F·d cos 90° = 0.', 'easy', 'Work done by forces'],
      ['n-work-2', 'Two bodies of masses m and 2m have equal linear momentum. The ratio of their kinetic energies (m : 2m) is:', ['1 : 2', '2 : 1', '4 : 1', '1 : 4'], 1, 'K = p²/2m; for equal p, K ∝ 1/m, so the ratio is (1/m) : (1/2m) = 2 : 1.', 'medium', 'Kinetic energy and momentum'],
      ['n-work-3', 'In a one-dimensional elastic collision between two bodies of equal mass with one initially at rest, the two bodies:', ['Stick together', 'Exchange their velocities', 'Both come to rest', 'Move in the same direction with equal speed'], 1, 'For equal masses in an elastic collision, the first body stops and the second moves off with the first body’s velocity.', 'medium', 'Elastic collisions']
    ],
    'phy11-thermodynamics': [
      ['n-phytherm-1', 'An ideal gas undergoes adiabatic free expansion into vacuum. Which statement is correct?', ['Temperature decreases', 'Temperature increases', 'Temperature remains unchanged', 'Work done by gas is PΔV'], 2, 'For free expansion into vacuum, Q = 0 and W = 0, so ΔU = 0. For an ideal gas ΔU depends only on temperature, so T stays unchanged.', 'hard', 'First law of thermodynamics'],
      ['n-phytherm-2', 'In an isochoric process, which statement is true?', ['ΔQ = ΔW', 'Work done by the gas is zero', 'Change in internal energy is zero', 'Pressure × volume is constant'], 1, 'Isochoric means constant volume, so ΔV = 0 and W = PΔV = 0; heat exchanged changes internal energy.', 'easy', 'Thermodynamic processes'],
      ['n-phytherm-3', 'A Carnot engine operates between 500 K and 300 K. Its efficiency is:', ['60%', '40%', '25%', '20%'], 1, 'η = 1 − T₂/T₁ = 1 − 300/500 = 0.40 = 40%.', 'medium', 'Carnot engine']
    ],
    'phy12-current': [
      ['n-current-1', 'If the current through a metallic wire is doubled while temperature and carrier density remain unchanged, the drift velocity of electrons:', ['Is halved', 'Is doubled', 'Remains unchanged', 'Becomes four times'], 1, 'I = n e A vd; for the same wire (n, e, A constant), vd ∝ I, so doubling current doubles drift velocity.', 'medium', 'Current and drift velocity'],
      ['n-current-2', 'Three resistors of 6 Ω each are connected in parallel. The equivalent resistance is:', ['18 Ω', '6 Ω', '2 Ω', '3 Ω'], 2, '1/R = 1/6 + 1/6 + 1/6 = 3/6 = 1/2, hence R = 2 Ω.', 'easy', 'Series and parallel circuits'],
      ['n-current-3', 'A uniform wire is stretched so that its length becomes twice the original length (volume constant). Its new resistance is:', ['2R', '4R', 'R/2', 'R'], 1, 'On doubling length, area halves. R′ = ρ(2L)/(A/2) = 4ρL/A = 4R.', 'medium', 'Resistance and resistivity']
    ],
    'phy12-ray-optics': [
      ['n-ray-1', 'For a real object, an image formed by a convex mirror is always:', ['Real, inverted and enlarged', 'Virtual, erect and diminished', 'Real, erect and enlarged', 'Virtual, inverted and enlarged'], 1, 'A convex mirror diverges rays and forms a virtual, erect, diminished image between the pole and focus for real objects.', 'easy', 'Spherical mirrors'],
      ['n-ray-2', 'The refractive index of glass relative to air is 1.5. The critical angle C for total internal reflection from glass to air satisfies:', ['sin C = 2/3', 'sin C = 3/2', 'sin C = 1/3', 'sin C = 3/4'], 0, 'sin C = n₂/n₁ = 1/1.5 = 2/3 (C ≈ 41.8°).', 'medium', 'Total internal reflection'],
      ['n-ray-3', 'An object is placed 30 cm from a convex lens of focal length 20 cm. The image is:', ['60 cm from lens, real, inverted and magnified 2×', '60 cm from lens, virtual, erect and magnified 2×', '12 cm from lens, real and diminished', '20 cm from lens, real and same size'], 0, '1/f = 1/v − 1/u with u = −30 cm gives 1/v = 1/20 − 1/30 = 1/60, v = +60 cm. m = v/u = 60/−30 = −2: real, inverted, magnified 2×.', 'medium', 'Thin lenses']
    ],
    'phy12-wave-optics': [
      ['n-wave-1', 'In Young’s double-slit experiment, if the slit separation d is doubled (all else constant), the fringe width:', ['Doubles', 'Halves', 'Remains same', 'Becomes four times'], 1, 'Fringe width β = λD/d is inversely proportional to d, so doubling d halves β.', 'easy', 'Interference'],
      ['n-wave-2', 'The Brewster angle for light incident from air onto a medium of refractive index 1.5 is closest to:', ['30°', '45°', '56.3°', '60°'], 2, 'At Brewster angle tan θp = n = 1.5, so θp = tan⁻¹(1.5) ≈ 56.3°.', 'medium', 'Polarisation'],
      ['n-wave-3', 'In single-slit diffraction, if the wavelength of light increases while slit width stays the same, the width of the central maximum:', ['Decreases', 'Increases', 'Remains unchanged', 'Becomes zero'], 1, 'Angular width of central maximum = 2λ/a, so it increases with wavelength λ.', 'medium', 'Diffraction']
    ],
    'chem11-thermodynamics': [
      ['n-chemtherm-1', 'For the reaction N₂(g) + 3H₂(g) → 2NH₃(g), which relation is correct?', ['ΔH = ΔU', 'ΔH > ΔU', 'ΔH < ΔU', 'ΔH = 0'], 2, 'Δng = 2 − 4 = −2. Since ΔH = ΔU + ΔngRT, ΔH = ΔU − 2RT < ΔU.', 'medium', 'Enthalpy and internal energy'],
      ['n-chemtherm-2', 'Which of the following has the highest molar entropy at 298 K?', ['H₂O(s)', 'H₂O(l)', 'H₂O(g)', 'All are equal'], 2, 'Gaseous water has the greatest molecular disorder and translational freedom, so its molar entropy is highest.', 'easy', 'Entropy'],
      ['n-chemtherm-3', 'A reaction is spontaneous at all temperatures when:', ['ΔH > 0 and ΔS > 0', 'ΔH < 0 and ΔS < 0', 'ΔH < 0 and ΔS > 0', 'ΔH > 0 and ΔS < 0'], 2, 'ΔG = ΔH − TΔS. If ΔH is negative and ΔS is positive, ΔG is negative at every temperature, so the reaction is spontaneous at all temperatures.', 'medium', 'Gibbs energy']
    ],
    'chem11-equilibrium': [
      ['n-equil-1', 'For an exothermic reversible reaction at equilibrium, increasing the temperature:', ['Increases K and shifts equilibrium forward', 'Decreases K and shifts equilibrium backward', 'Leaves K unchanged with no shift', 'Doubles K and shifts forward'], 1, 'Increasing temperature favours the endothermic (reverse) direction for an exothermic reaction, so equilibrium shifts backward and Kc decreases.', 'medium', 'Le Chatelier’s principle'],
      ['n-equil-2', 'The pH of 0.001 M HCl solution at 25 °C is:', ['3', '11', '1', '2'], 0, 'HCl is a strong acid: [H⁺] = 10⁻³ M, so pH = −log(10⁻³) = 3.', 'easy', 'pH scale'],
      ['n-equil-3', 'In the Haber process N₂(g) + 3H₂(g) ⇌ 2NH₃(g), increasing pressure at constant temperature:', ['Shifts equilibrium forward towards NH₃', 'Shifts equilibrium backward towards N₂ and H₂', 'Does not shift equilibrium', 'Decreases Kc'], 0, 'Increasing pressure shifts equilibrium towards the side with fewer gas moles; here 4 moles gas → 2 moles gas, so the forward reaction is favoured.', 'easy', 'Pressure and equilibrium']
    ],
    'chem11-bonding': [
      ['n-bond-1', 'According to VSEPR theory, the shape of the NH₃ molecule is:', ['Trigonal planar', 'Trigonal pyramidal', 'Tetrahedral', 'Bent (V-shaped)'], 1, 'N has three bond pairs and one lone pair; repulsion from the lone pair gives a trigonal pyramidal shape with bond angle ~107°.', 'easy', 'VSEPR theory'],
      ['n-bond-2', 'The hybridisation of each carbon atom in ethyne (C₂H₂) is:', ['sp³', 'sp²', 'sp', 'sp³d'], 2, 'Each carbon in H–C≡C–H is bonded to two atoms with no lone pair, so it is sp hybridised.', 'easy', 'Hybridisation'],
      ['n-bond-3', 'According to molecular orbital theory, the O₂ molecule has:', ['Bond order 2 and is diamagnetic', 'Bond order 2 and is paramagnetic', 'Bond order 1 and is paramagnetic', 'Bond order 3 and is paramagnetic'], 1, 'O₂ has 12 valence electrons in MOs: bond order = (10 − 6)/2 = 2, with two unpaired electrons in π*2p orbitals, making it paramagnetic.', 'medium', 'Molecular orbital theory']
    ],
    'chem11-hydrocarbons': [
      ['n-hydro-1', 'The major product formed when propene reacts with HBr is:', ['1-Bromopropane', '2-Bromopropane', '1,2-Dibromopropane', 'Propane'], 1, 'By Markovnikov’s rule, H adds to the carbon with more hydrogens (terminal carbon) and Br adds to the middle carbon, giving 2-bromopropane.', 'easy', 'Markovnikov addition'],
      ['n-hydro-2', 'Benzene undergoes electrophilic substitution rather than addition reactions mainly because:', ['It has localized alternating double bonds', 'Aromatic delocalisation makes addition disrupt its extra stability', 'It is a saturated hydrocarbon', 'Addition requires light only'], 1, 'The delocalised π electron cloud gives benzene unusual stability (resonance energy). Addition would destroy aromaticity, so substitution is preferred.', 'medium', 'Aromaticity'],
      ['n-hydro-3', 'Propene (CH₃CH=CH₂) on reductive ozonolysis gives:', ['Ethanal and methanal', 'Propanal only', 'Ethanoic acid and CO₂', 'Acetone and methanal'], 0, 'Cleaving the C=C double bond gives CH₃CHO (ethanal) from the internal carbon and HCHO (methanal) from the terminal CH₂.', 'medium', 'Ozonolysis']
    ],
    'chem12-solutions': [
      ['n-solutions-1', 'Which 1 molal aqueous solution has the highest boiling point (assuming complete dissociation where applicable)?', ['1 m glucose', '1 m NaCl', '1 m CaCl₂', '1 m urea'], 2, 'Elevation in boiling point is colligative: ΔTb ∝ i·m. CaCl₂ gives 3 ions (i = 3), highest among the options (glucose/urea i = 1, NaCl i = 2).', 'medium', 'Colligative properties'],
      ['n-solutions-2', 'For a solution of a non-volatile solute in a volatile solvent, relative lowering of vapour pressure equals:', ['Mole fraction of solute', 'Mole fraction of solvent', 'Molality of solution', 'Molarity of solution'], 0, 'Raoult’s law: (p⁰ − p)/p⁰ = x_solute for a non-volatile solute.', 'easy', 'Raoult’s law'],
      ['n-solutions-3', 'The van’t Hoff factor (i) of K₂SO₄ in water, assuming complete dissociation, is:', ['1', '2', '3', '4'], 2, 'K₂SO₄ → 2K⁺ + SO₄²⁻ gives three ions per formula unit, so i = 3.', 'easy', 'van’t Hoff factor']
    ],
    'chem12-electrochemistry': [
      ['n-electro-1', 'The standard electrode potential of the standard hydrogen electrode (SHE) at 298 K is taken as:', ['1.00 V', '0.00 V', '0.76 V', '−0.76 V'], 1, 'By convention, the standard hydrogen electrode is assigned a potential of exactly 0.00 V at all temperatures.', 'easy', 'Electrode potentials'],
      ['n-electro-2', 'During electrolysis of molten NaCl, the product formed at the cathode is:', ['Cl₂', 'Na metal', 'NaOH', 'H₂'], 1, 'Na⁺ ions are reduced at the cathode: Na⁺ + e⁻ → Na. Cl⁻ is oxidised to Cl₂ at the anode.', 'easy', 'Electrolysis'],
      ['n-electro-3', 'The mass of copper deposited at the cathode during electrolysis of CuSO₄ solution by 1 faraday of charge is (atomic mass Cu = 63.5):', ['63.5 g', '31.75 g', '127 g', '16 g'], 1, 'Cu²⁺ + 2e⁻ → Cu requires 2 F per mole. 1 F deposits 0.5 mol Cu = 0.5 × 63.5 = 31.75 g.', 'medium', 'Faraday’s laws']
    ],
    'chem12-kinetics': [
      ['n-kinetics-1', 'For a first-order reaction, the half-life (t₁/₂) is:', ['Directly proportional to initial concentration', 'Inversely proportional to initial concentration', 'Independent of initial concentration', 'Proportional to the square of initial concentration'], 2, 'For first order, t₁/₂ = 0.693/k, which depends only on the rate constant and not on initial reactant concentration.', 'easy', 'Order of reaction'],
      ['n-kinetics-2', 'For a reaction with rate = k[A]²[B], the overall order of the reaction is:', ['0', '1', '3', '4'], 2, 'Overall order is the sum of exponents in the rate law: 2 + 1 = 3.', 'easy', 'Rate law'],
      ['n-kinetics-3', 'Increasing temperature increases the rate of a reaction mainly because:', ['Activation energy increases sharply', 'The fraction of molecules with energy ≥ Ea increases', 'Collision frequency becomes zero', 'Reactant concentration increases'], 1, 'Higher temperature raises the fraction of molecules possessing energy equal to or greater than activation energy, increasing the effective collision rate exponentially (Arrhenius equation).', 'medium', 'Arrhenius equation']
    ],
    'chem12-coordination': [
      ['n-coord-1', 'In the complex [Ni(CO)₄], the oxidation state of Ni and the geometry are:', ['+2, tetrahedral', '0, tetrahedral', '+2, square planar', '0, square planar'], 1, 'CO is a neutral ligand, so Ni has oxidation state 0. With four ligands and d¹⁰ configuration (sp³), the complex is tetrahedral.', 'medium', 'Coordination chemistry basics'],
      ['n-coord-2', 'EDTA is an example of which type of ligand?', ['Monodentate', 'Bidentate', 'Hexadentate', 'Tridentate'], 2, 'EDTA (ethylenediaminetetraacetate) binds a metal ion through two nitrogen atoms and four oxygen atoms, making it hexadentate.', 'easy', 'Ligands'],
      ['n-coord-3', 'The complex [Fe(CN)₆]⁴⁻ is:', ['Paramagnetic with 4 unpaired electrons', 'Paramagnetic with 2 unpaired electrons', 'Diamagnetic with 0 unpaired electrons', 'Paramagnetic with 1 unpaired electron'], 2, 'Fe is +2 (d⁶). CN⁻ is a strong-field ligand causing large splitting: t₂g⁶ eg⁰, all electrons paired, so the complex is diamagnetic with 0 unpaired electrons.', 'hard', 'Crystal field theory']
    ],
    'chem12-alcohols': [
      ['n-alcohols-1', 'Which alcohol gives immediate turbidity with Lucas reagent at room temperature?', ['tert-Butyl alcohol', 'Ethanol', 'Methanol', 'n-Propanol'], 0, 'Lucas reagent reacts fastest with tertiary alcohols, forming insoluble alkyl chloride (turbidity) immediately; secondary takes ~5 min and primary requires heating.', 'easy', 'Lucas test'],
      ['n-alcohols-2', 'Phenol is more acidic than ethanol mainly because:', ['Phenol is a strong base', 'The phenoxide ion is stabilised by resonance', 'Ethanol has no –OH group', 'Phenol has higher molecular mass'], 1, 'The negative charge on the phenoxide ion is delocalised by resonance into the aromatic ring, stabilising the conjugate base and increasing acidity.', 'medium', 'Acidity of phenols'],
      ['n-alcohols-3', 'Dehydration of ethanol with concentrated H₂SO₄ at 443 K gives mainly:', ['Ethene', 'Ethane', 'Ethanal', 'Diethyl ether'], 0, 'At 443 K, elimination (dehydration) of ethanol gives ethene; at lower temperature (~413 K), ethoxyethane (diethyl ether) is favoured.', 'medium', 'Dehydration of alcohols']
    ],
    'chem12-aldehydes': [
      ['n-aldehyde-1', 'Which compound gives a positive Tollens’ test (silver mirror)?', ['Acetone', 'Acetaldehyde', 'Benzophenone', 'Acetophenone'], 1, 'Tollens’ reagent oxidises aldehydes to carboxylates while Ag⁺ is reduced to metallic silver; acetaldehyde is an aldehyde while the others are ketones.', 'easy', 'Tollens’ test'],
      ['n-aldehyde-2', 'Which compound undergoes the Cannizzaro reaction when treated with concentrated NaOH?', ['HCHO', 'CH₃CHO', 'CH₃COCH₃', 'CH₃CH₂CHO'], 0, 'Cannizzaro reaction occurs for aldehydes lacking α-hydrogen. HCHO has no α-H, whereas the other options do.', 'medium', 'Cannizzaro reaction'],
      ['n-aldehyde-3', 'Which of the following cannot undergo an aldol condensation because it lacks α-hydrogen?', ['Benzaldehyde', 'Acetone', 'Propanal', 'Acetaldehyde'], 0, 'Aldol condensation requires at least one α-hydrogen. Benzaldehyde (C₆H₅CHO) has none on the carbonyl carbon’s adjacent carbon.', 'medium', 'Aldol condensation']
    ],
    'chem12-biomolecules': [
      ['n-chembio-1', 'On hydrolysis, sucrose gives:', ['Glucose and galactose', 'Glucose and fructose', 'Fructose and fructose', 'Glucose and glucose'], 1, 'Sucrose is a disaccharide of α-D-glucose and β-D-fructose linked through C1–C2; hydrolysis gives an equimolar mixture called invert sugar.', 'easy', 'Carbohydrates'],
      ['n-chembio-2', 'The α-helix secondary structure of proteins is stabilised by:', ['Peptide bonds between adjacent residues', 'Hydrogen bonds between backbone C=O and N–H groups', 'Disulfide cross-links only', 'Ionic bonds between side chains only'], 1, 'The α-helix is held by intramolecular hydrogen bonds between carbonyl oxygen of one peptide bond and amide hydrogen of another (i to i+4).', 'medium', 'Protein structure'],
      ['n-chembio-3', 'The sugar present in RNA is:', ['Glucose', 'Deoxyribose', 'Ribose', 'Fructose'], 2, 'RNA contains β-D-ribose, while DNA contains β-D-2-deoxyribose.', 'easy', 'Nucleic acids']
    ],
    'bio11-biomolecules': [
      ['n-biomol-1', 'The main storage polysaccharide in animals is:', ['Starch', 'Cellulose', 'Glycogen', 'Chitin'], 2, 'Glycogen is the storage carbohydrate in animals and is stored mainly in liver and skeletal muscles.', 'easy', 'Carbohydrates'],
      ['n-biomol-2', 'Enzymes increase the rate of biochemical reactions by:', ['Increasing ΔG of the reaction', 'Lowering activation energy by stabilising the transition state', 'Changing the equilibrium constant', 'Raising the activation energy'], 1, 'Enzymes provide an alternative lower-energy pathway by binding and stabilising the transition state, thus lowering activation energy; ΔG and equilibrium constant remain unchanged.', 'easy', 'Enzymes'],
      ['n-biomol-3', 'A molecule composed of glycerol, two fatty acids and a phosphate-containing group is a:', ['Triglyceride', 'Phospholipid', 'Wax', 'Steroid'], 1, 'Phospholipids are glycerol-based lipids with two fatty acid tails and a polar phosphate-containing head, forming cell membrane bilayers.', 'medium', 'Lipids']
    ],
    'bio11-digestion': [
      ['n-digestion-1', 'Maximum absorption of digested nutrients occurs in the:', ['Stomach', 'Large intestine', 'Small intestine (jejunum and ileum)', 'Oesophagus'], 2, 'The jejunum and ileum have villi and microvilli that greatly increase surface area, and most digested food is absorbed there.', 'easy', 'Absorption'],
      ['n-digestion-2', 'Bile salts help in digestion by:', ['Chemically digesting proteins', 'Emulsifying fats into small droplets', 'Absorbing water only', 'Digesting lactose'], 1, 'Bile contains no digestive enzymes; bile salts emulsify fats, increasing surface area for lipase action, and help neutralise acidic chyme.', 'easy', 'Bile'],
      ['n-digestion-3', 'The enzyme responsible for digestion of lactose into glucose and galactose is:', ['Maltase', 'Lactase', 'Sucrase', 'Pepsin'], 1, 'Lactase (β-galactosidase), present in intestinal brush border, hydrolyses lactose into glucose and galactose. Its deficiency causes lactose intolerance.', 'easy', 'Disaccharidases']
    ],
    'bio11-breathing': [
      ['n-breathing-1', 'In the alveoli, oxygen diffuses from alveolar air into blood because:', ['Blood has a higher PO₂ than alveolar air', 'Alveolar PO₂ is higher than blood PO₂ and gases move along partial pressure gradients', 'Oxygen is actively transported into blood', 'Osmosis drives oxygen into blood'], 1, 'Alveolar PO₂ (~104 mm Hg) exceeds deoxygenated blood PO₂ (~40 mm Hg), so O₂ diffuses passively into blood along its partial pressure gradient.', 'medium', 'Exchange of gases'],
      ['n-breathing-2', 'The largest fraction of carbon dioxide is transported by blood in the form of:', ['Dissolved CO₂ in plasma', 'Carbaminohemoglobin', 'Bicarbonate ions', 'Carbonic acid'], 2, 'About 70% of CO₂ is transported as bicarbonate ions (HCO₃⁻), about 20–23% as carbaminohemoglobin and ~7% dissolved in plasma.', 'easy', 'Transport of CO₂'],
      ['n-breathing-3', 'Which lung volume cannot be expelled even after maximal forced expiration?', ['Tidal volume', 'Inspiratory reserve volume', 'Expiratory reserve volume', 'Residual volume'], 3, 'Residual volume is the air remaining in lungs after maximal expiration; vital capacity = TV + IRV + ERV excludes residual volume.', 'medium', 'Lung volumes']
    ],
    'bio11-circulation': [
      ['n-circulation-1', 'The pacemaker of the human heart is the:', ['AV node', 'SA node', 'Bundle of His', 'Purkinje fibres'], 1, 'The sino-atrial (SA) node generates the fastest spontaneous action potentials (~70–75 per minute) and initiates each heartbeat.', 'easy', 'Heart conduction'],
      ['n-circulation-2', 'In the ABO blood group system, blood group O is called the universal donor because its red blood cells have:', ['Only A antigen', 'Only B antigen', 'Both A and B antigens', 'Neither A nor B antigen'], 3, 'Group O RBCs lack both A and B antigens, so recipient antibodies do not react with them. (For transfusion, O negative packed cells are used as universal donor.)', 'easy', 'Blood groups'],
      ['n-circulation-3', 'The duration of ventricular systole in a normal cardiac cycle of 0.8 s is about:', ['0.1 s', '0.3 s', '0.4 s', '0.8 s'], 1, 'A cardiac cycle lasts ~0.8 s: atrial systole 0.1 s, ventricular systole 0.3 s and joint diastole 0.4 s.', 'medium', 'Cardiac cycle']
    ],
    'bio11-neural': [
      ['n-neural-1', 'The resting membrane potential of a neuron is negative inside primarily because:', ['Na⁺ influx makes the inside positive', 'High K⁺ permeability (K⁺ efflux) and the electrogenic Na⁺/K⁺ pump keep the inside negative', 'Cl⁻ influx makes the inside positive', 'No ions cross the membrane at rest'], 1, 'At rest, the membrane is far more permeable to K⁺ than Na⁺; K⁺ diffuses out down its gradient, leaving negative charge inside. The 3 Na⁺ out / 2 K⁺ in pump also contributes electrogenic negativity.', 'medium', 'Resting potential'],
      ['n-neural-2', 'During depolarisation of an axon membrane, the main event is:', ['Voltage-gated Na⁺ channels open and Na⁺ enters the axon', 'Voltage-gated K⁺ channels open and K⁺ enters the axon', 'Na⁺/K⁺ pump stops all ion movement', 'Cl⁻ channels open and Cl⁻ leaves the axon'], 0, 'Stimulus opens voltage-gated Na⁺ channels; rapid Na⁺ influx reverses membrane polarity to about +30 mV inside.', 'easy', 'Action potential'],
      ['n-neural-3', 'Transmission across a chemical synapse is unidirectional because:', ['Gap junctions conduct only one way', 'Neurotransmitter is released from the presynaptic terminal and receptors are present on the postsynaptic membrane', 'Myelin forces current in one direction', 'Calcium enters only the postsynaptic neuron'], 1, 'Neurotransmitters are stored in presynaptic vesicles and released into the synaptic cleft, where they bind specific receptors on the postsynaptic membrane; the reverse arrangement does not exist.', 'medium', 'Synaptic transmission']
    ],
    'bio12-sexual-repro': [
      ['n-sexrepro-1', 'The primary endosperm nucleus (PEN) is triploid because it is formed by:', ['Fusion of two sperm nuclei', 'Fusion of one sperm with two polar nuclei', 'Fusion of egg with an antipodal cell', 'Fusion of two eggs'], 1, 'In angiosperms, double fertilisation involves one male gamete fusing with the egg (syngamy → diploid zygote) and the second male gamete fusing with two polar nuclei of the central cell (triple fusion → triploid PEN).', 'medium', 'Double fertilisation'],
      ['n-sexrepro-2', 'A typical angiosperm embryo sac at maturity is:', ['8-celled and 8-nucleate', '7-celled and 8-nucleate', '7-celled and 7-nucleate', '8-celled and 4-nucleate'], 1, 'The mature embryo sac has 7 cells and 8 nuclei: 3 antipodals, 2 synergids, 1 egg cell and 1 central cell with 2 polar nuclei.', 'easy', 'Embryo sac'],
      ['n-sexrepro-3', 'The seed coat of a typical seed develops from:', ['Ovary wall', 'Integuments', 'Nucellus', 'Endosperm'], 1, 'After fertilisation, the ovule becomes the seed; integuments develop into the seed coat, while the ovary develops into the fruit wall (pericarp).', 'easy', 'Seed development']
    ],
    'bio12-molecular': [
      ['n-molecular-1', 'In the Meselson–Stahl experiment, E. coli with DNA fully labelled with ¹⁵N was grown in ¹⁴N medium for one generation. The resulting DNA was:', ['All heavy (¹⁵N/¹⁵N)', 'All hybrid (¹⁵N/¹⁴N)', 'Half heavy and half light', 'All light (¹⁴N/¹⁴N)'], 1, 'Each daughter DNA molecule receives one parental ¹⁵N strand and one newly synthesised ¹⁴N strand, so after one generation all DNA is hybrid with intermediate density.', 'medium', 'Semi-conservative replication'],
      ['n-molecular-2', 'In the lac operon, the molecule that acts as inducer by binding the repressor is:', ['Glucose', 'Allolactose', 'Tryptophan', 'Galactose'], 1, 'Lactose enters cells and is converted to allolactose, which binds the lac repressor, preventing it from binding the operator and allowing transcription.', 'medium', 'Lac operon'],
      ['n-molecular-3', 'Which of the following is a stop codon?', ['UAA', 'UUU', 'AUG', 'UGG'], 0, 'UAA, UAG and UGA are stop codons. UUU codes for phenylalanine, AUG is the start codon (methionine) and UGG codes for tryptophan.', 'easy', 'Genetic code']
    ],
    'bio12-biotech-principles': [
      ['n-biotec-principles-1', 'The temperature used for denaturation of double-stranded DNA in a PCR cycle is approximately:', ['37 °C', '55 °C', '94 °C', '72 °C'], 2, 'PCR denaturation is carried out around 94 °C to separate DNA strands; annealing is ~55 °C and extension by Taq polymerase is ~72 °C.', 'easy', 'PCR'],
      ['n-biotec-principles-2', 'The recognition sequence of the restriction endonuclease EcoRI is:', ['GGATCC', 'GAATTC', 'AAGCTT', 'GTCGAC'], 1, 'EcoRI recognises 5′-GAATTC-3′ and cuts between G and A on both strands, producing sticky ends with 5′-AATT overhangs.', 'medium', 'Restriction enzymes'],
      ['n-biotec-principles-3', 'The selectable markers present in the plasmid vector pBR322 are:', ['ampR and tetR', 'kanR and neoR', 'Only ampR', 'Only tetR'], 0, 'pBR322 carries genes conferring resistance to ampicillin (ampR) and tetracycline (tetR), used to select transformed E. coli host cells.', 'medium', 'Cloning vectors']
    ],
    'bio12-biotech-applications': [
      ['n-biotec-apps-1', 'Bt cotton is resistant to bollworm because:', ['The protoxin is active immediately in soil', 'The inactive protoxin crystal is converted to active toxin in the alkaline midgut of insect larvae', 'The toxin kills adult moths by contact', 'The toxin acts only in the acidic human stomach'], 1, 'cry genes of Bacillus thuringiensis encode an inactive protoxin crystal. When ingested by larvae, the alkaline midgut solubilises it and converts it to active toxin, which creates pores in midgut epithelial cells.', 'medium', 'Bt crops'],
      ['n-biotec-apps-2', 'Nematode resistance was introduced into tobacco plants by RNA interference using:', ['A Bt toxin gene', 'Double-stranded RNA against nematode mRNA', 'A Cry protein gene', 'A herbicide-resistance gene'], 1, 'Using Agrobacterium vectors, dsRNA was introduced into tobacco. The RNAi machinery silenced specific nematode mRNAs, preventing infection by Meloidogyne incognita.', 'medium', 'RNA interference'],
      ['n-biotec-apps-3', 'The first clinical gene therapy in 1990 was given to a 4-year-old girl suffering from:', ['Cystic fibrosis', 'Haemophilia', 'ADA deficiency', 'Sickle-cell anaemia'], 2, 'The first gene therapy treated adenosine deaminase (ADA) deficiency. Corrected ADA-coding lymphocytes were infused into the patient.', 'easy', 'Gene therapy']
    ],
    'bio12-human-repro': [
      ['n-humanrepro-1', 'Luteinising hormone (LH) in males stimulates:', ['Sertoli cells to nourish sperms', 'Leydig cells to secrete androgens', 'Granulosa cells to secrete oestrogen', 'Corpus luteum to secrete progesterone'], 1, 'Leydig (interstitial) cells respond to LH by secreting androgens, mainly testosterone; FSH acts on Sertoli cells.', 'medium', 'Male reproductive hormones'],
      ['n-humanrepro-2', 'Ovulation in a human menstrual cycle is triggered around day 14 by a rapid surge of:', ['FSH on day 1', 'Progesterone on day 5', 'LH around mid-cycle', 'Oestrogen on day 28'], 2, 'A peak in LH levels around the middle of the cycle induces rupture of the Graafian follicle and release of the ovum (ovulation).', 'easy', 'Menstrual cycle'],
      ['n-humanrepro-3', 'Fertilisation in humans normally occurs in the:', ['Uterus', 'Ampullary–isthmic junction of the fallopian tube', 'Cervix', 'Vagina'], 1, 'The sperm meets the ovum at the ampullary–isthmic junction of the fallopian tube. The zygote then divides and moves towards the uterus for implantation.', 'medium', 'Fertilisation']
    ]
  };

  const out = {};
  Object.keys(RAW).forEach(chapterId => {
    out[chapterId] = RAW[chapterId].map(function (row) {
      return { id: row[0], q: row[1], opts: row[2], ans: row[3], exp: row[4], diff: row[5], topic: row[6] };
    });
  });
  window.CC_NEET_QUESTIONS = out;
})();
