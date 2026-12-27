/* Concept Clash — NEET UG syllabus data + runtime-extensible registry.
   Chapters/topics can be added without rebuilding:
   - edit this file, or
   - call window.CC_SYLLABUS.addChapter(...) / addTopic(...) from the in-app Syllabus screen.
   Custom additions are stored in localStorage under cc_syllabus_custom_v1. */
(function () {
  'use strict';
  const STORE_KEY = 'cc_syllabus_custom_v1';

  function slug(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  }
  function loadCustom() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (v && typeof v === 'object') {
        return { chapters: Array.isArray(v.chapters) ? v.chapters : [], topics: Array.isArray(v.topics) ? v.topics : [] };
      }
    } catch (_) {}
    return { chapters: [], topics: [] };
  }
  function saveCustom() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(custom)); } catch (_) {}
  }

  /* ---------- Base NEET UG syllabus structure (chapter-level, with topics) ---------- */
  const RAW = {
    id: 'neet-ug',
    name: 'NEET UG',
    subjects: [
      {
        id: 'physics', name: 'Physics',
        classes: [
          {
            classNo: 11,
            streams: [{
              id: 'physics', name: 'Physics',
              chapters: [
                { id: 'phy11-units', title: 'Units and Measurements', topics: ['Units and dimensions', 'Dimensional analysis and applications', 'Significant figures', 'Errors in measurement'] },
                { id: 'phy11-motion-straight', title: 'Motion in a Straight Line', topics: ['Position, path length and displacement', 'Speed and velocity', 'Uniform and non-uniform motion', 'Kinematic equations', 'Position-time and velocity-time graphs'] },
                { id: 'phy-kin', title: 'Motion in a Plane', topics: ['Scalars and vectors', 'Vector addition and resolution', 'Projectile motion', 'Uniform circular motion', 'Relative velocity'] },
                { id: 'phy11-laws-motion', title: 'Laws of Motion', topics: ["Newton's laws of motion", 'Momentum and impulse', 'Friction', 'Circular motion dynamics', 'Equilibrium of forces'] },
                { id: 'phy11-work-energy', title: 'Work, Energy and Power', topics: ['Work done by constant and variable forces', 'Kinetic and potential energy', 'Work-energy theorem', 'Conservation of mechanical energy', 'Power', 'Collisions'] },
                { id: 'phy11-rotational', title: 'System of Particles and Rotational Motion', topics: ['Centre of mass', 'Torque and angular momentum', 'Moment of inertia', 'Rotational motion', 'Equilibrium of rigid bodies'] },
                { id: 'phy11-gravitation', title: 'Gravitation', topics: ['Universal law of gravitation', 'Acceleration due to gravity', 'Gravitational potential and potential energy', 'Escape velocity', 'Orbital motion of satellites', "Kepler's laws"] },
                { id: 'phy11-solids', title: 'Mechanical Properties of Solids', topics: ['Stress and strain', "Hooke's law", 'Elastic moduli', 'Elastic behaviour of materials'] },
                { id: 'phy11-fluids', title: 'Mechanical Properties of Fluids', topics: ['Pressure in fluids', "Pascal's law", "Archimedes' principle", 'Surface tension', 'Viscosity', "Bernoulli's principle", 'Reynolds number'] },
                { id: 'phy11-thermal', title: 'Thermal Properties of Matter', topics: ['Temperature and heat', 'Thermal expansion', 'Specific heat capacity', 'Change of state', 'Heat transfer (conduction, convection, radiation)', "Newton's law of cooling"] },
                { id: 'phy11-thermodynamics', title: 'Thermodynamics', topics: ['Thermal equilibrium and zeroth law', 'First law of thermodynamics', 'Thermodynamic processes', 'Second law of thermodynamics', 'Carnot engine and refrigerators'] },
                { id: 'phy11-kinetic-theory', title: 'Kinetic Theory of Gases', topics: ['Molecular nature of matter', 'Kinetic theory of ideal gases', 'Law of equipartition of energy', 'Mean free path', 'Specific heat capacities of gases'] },
                { id: 'phy11-oscillations', title: 'Oscillations', topics: ['Periodic and oscillatory motion', 'Simple harmonic motion', 'SHM and uniform circular motion', 'Oscillations of a spring', 'Simple pendulum', 'Damped and forced oscillations', 'Resonance'] },
                { id: 'phy11-waves', title: 'Waves', topics: ['Transverse and longitudinal waves', 'Speed of travelling waves', 'Principle of superposition', 'Reflection of waves', 'Standing waves and normal modes', 'Beats', 'Doppler effect'] }
              ]
            }]
          },
          {
            classNo: 12,
            streams: [{
              id: 'physics', name: 'Physics',
              chapters: [
                { id: 'phy12-charges-fields', title: 'Electric Charges and Fields', topics: ["Electric charge and Coulomb's law", 'Electric field and field lines', 'Electric flux and Gauss law', 'Applications of Gauss law'] },
                { id: 'phy12-potential-capacitance', title: 'Electrostatic Potential and Capacitance', topics: ['Electrostatic potential and potential difference', 'Equipotential surfaces', 'Electric potential energy', 'Capacitors and capacitance', 'Dielectrics', 'Energy stored in capacitors'] },
                { id: 'phy12-current', title: 'Current Electricity', topics: ['Electric current and drift velocity', 'Ohm law and resistivity', 'Electrical energy and power', 'Combination of resistors', "Kirchhoff's laws", 'Wheatstone bridge', 'Potentiometer'] },
                { id: 'phy12-moving-charges', title: 'Moving Charges and Magnetism', topics: ['Magnetic force on moving charges', 'Biot-Savart law', 'Ampere circuital law', 'Magnetic field of solenoid and toroid', 'Force between parallel currents', 'Torque on current loop', 'Moving coil galvanometer'] },
                { id: 'phy12-magnetism-matter', title: 'Magnetism and Matter', topics: ['Bar magnet and magnetic field', 'Magnetic dipole', "Earth's magnetism", 'Magnetisation and magnetic susceptibility', 'Hysteresis', 'Permanent magnets and electromagnets'] },
                { id: 'phy12-emi', title: 'Electromagnetic Induction', topics: ['Magnetic flux and Faraday laws', "Lenz's law", 'Motional EMF', 'Eddy currents', 'Self and mutual inductance', 'AC generator'] },
                { id: 'phy12-ac', title: 'Alternating Current', topics: ['AC voltage and current', 'Phasors and AC circuits', 'Resonance in LCR circuits', 'Power in AC circuits', 'LC oscillations', 'Transformers'] },
                { id: 'phy12-emwaves', title: 'Electromagnetic Waves', topics: ['Displacement current', 'Electromagnetic waves and their properties', 'Electromagnetic spectrum', 'Energy and momentum of EM waves'] },
                { id: 'phy12-ray-optics', title: 'Ray Optics and Optical Instruments', topics: ['Reflection and refraction', 'Total internal reflection', 'Thin lens and lensmaker formula', 'Prism and dispersion', 'Optical instruments (microscope, telescope, etc.)'] },
                { id: 'phy12-wave-optics', title: 'Wave Optics', topics: ['Huygens principle', 'Interference and Young double slit', 'Diffraction', 'Polarisation'] },
                { id: 'phy12-dual-nature', title: 'Dual Nature of Radiation and Matter', topics: ['Photoelectric effect', "Einstein's photoelectric equation", 'Matter waves and de Broglie wavelength', 'Davisson-Germer experiment'] },
                { id: 'phy12-atoms', title: 'Atoms', topics: ['Atomic spectra and spectral series', 'Bohr model of the hydrogen atom', 'Energy levels', 'Hydrogen-like atoms'] },
                { id: 'phy12-nuclei', title: 'Nuclei', topics: ['Atomic mass and nuclear binding energy', 'Nuclear force', 'Radioactivity', 'Law of radioactive decay', 'Nuclear fission and fusion'] },
                { id: 'phy12-semiconductors', title: 'Semiconductor Electronics: Materials, Devices and Simple Circuits', topics: ['Energy bands in solids', 'Intrinsic and extrinsic semiconductors', 'p-n junction diode', 'Diode as rectifier', 'Special purpose diodes (LED, photodiode, solar cell)', 'Logic gates'] }
              ]
            }]
          }
        ]
      },
      {
        id: 'chemistry', name: 'Chemistry',
        classes: [
          {
            classNo: 11,
            streams: [
              {
                id: 'physical', name: 'Physical Chemistry',
                chapters: [
                  { id: 'chem11-basic', title: 'Some Basic Concepts of Chemistry', topics: ['Importance and scope of chemistry', 'Laws of chemical combination', 'Atomic and molecular masses', 'Mole concept and molar mass', 'Stoichiometry and limiting reagent', 'Concentration terms'] },
                  { id: 'chem-atom', title: 'Structure of Atom', topics: ['Discovery of subatomic particles', 'Atomic models', 'Bohr model and hydrogen spectrum', 'Dual nature and de Broglie relation', 'Heisenberg uncertainty principle', 'Quantum numbers and orbitals', 'Electronic configuration and Aufbau principles'] },
                  { id: 'chem11-states', title: 'States of Matter', topics: ['Intermolecular forces and thermal energy', 'Gaseous state and gas laws', 'Ideal gas equation', 'Kinetic molecular theory of gases', 'Liquefaction of gases', 'Liquid state and properties'] },
                  { id: 'chem11-thermodynamics', title: 'Thermodynamics', topics: ['System and surroundings', 'First law of thermodynamics', 'Enthalpy and heat capacity', "Hess's law", 'Entropy and spontaneity', 'Gibbs free energy'] },
                  { id: 'chem11-equilibrium', title: 'Equilibrium', topics: ['Chemical equilibrium and equilibrium constant', "Le Chatelier's principle", 'Ionic equilibrium', 'Acids, bases and salts', 'pH and buffers', 'Solubility product'] },
                  { id: 'chem11-redox', title: 'Redox Reactions', topics: ['Oxidation and reduction', 'Oxidation numbers', 'Balancing redox reactions', 'Types of redox reactions'] }
                ]
              },
              {
                id: 'inorganic', name: 'Inorganic Chemistry',
                chapters: [
                  { id: 'chem11-periodicity', title: 'Classification of Elements and Periodicity in Properties', topics: ['Periodic table and modern periodic law', 'Electronic configuration and periodicity', 'Atomic and ionic radii', 'Ionisation enthalpy', 'Electron gain enthalpy', 'Electronegativity', 'Anomalous properties'] },
                  { id: 'chem11-bonding', title: 'Chemical Bonding and Molecular Structure', topics: ['Ionic and covalent bonding', 'Lewis structures', 'VSEPR theory', 'Valence bond theory and hybridisation', 'Molecular orbital theory', 'Bond parameters', 'Hydrogen bonding'] },
                  { id: 'chem11-hydrogen', title: 'Hydrogen', topics: ['Position of hydrogen in periodic table', 'Isotopes of hydrogen', 'Hydrides', 'Water and hydrogen peroxide', 'Hydrogen as a fuel'] },
                  { id: 'chem11-sblock', title: 'The s-Block Elements', topics: ['Group 1 and Group 2 elements', 'Alkali and alkaline earth metals', 'Properties and compounds', 'Biological importance'] },
                  { id: 'chem11-pblock', title: 'The p-Block Elements', topics: ['Group 13 and 14 elements', 'Boron and carbon families', 'Trends in properties', 'Important compounds'] },
                  { id: 'chem11-environmental', title: 'Environmental Chemistry', topics: ['Environmental pollution', 'Atmospheric pollution and photochemical smog', 'Water pollution and purification', 'Soil and industrial waste management', 'Green chemistry'] }
                ]
              },
              {
                id: 'organic', name: 'Organic Chemistry',
                chapters: [
                  { id: 'chem11-organic-basics', title: 'Organic Chemistry: Some Basic Principles and Techniques', topics: ['Classification and nomenclature', 'Isomerism', 'Fundamental concepts of organic reaction mechanisms', 'Inductive, resonance and hyperconjugation effects', 'Purification and qualitative/quantitative analysis'] },
                  { id: 'chem11-hydrocarbons', title: 'Hydrocarbons', topics: ['Alkanes', 'Alkenes', 'Alkynes', 'Aromatic hydrocarbons', 'Benzene and its derivatives', 'Reaction mechanisms'] }
                ]
              }
            ]
          },
          {
            classNo: 12,
            streams: [
              {
                id: 'physical', name: 'Physical Chemistry',
                chapters: [
                  { id: 'chem12-solid', title: 'Solid State', topics: ['Classification of solids', 'Crystal lattices and unit cells', 'Packing efficiency and density', 'Imperfections in solids', 'Electrical and magnetic properties'] },
                  { id: 'chem12-solutions', title: 'Solutions', topics: ['Types of solutions', 'Solubility', "Raoult's law", 'Colligative properties', 'Abnormal molar mass', "Van't Hoff factor"] },
                  { id: 'chem12-electrochemistry', title: 'Electrochemistry', topics: ['Electrochemical cells', 'Nernst equation', 'Gibbs energy and equilibrium', 'Conductance of electrolytic solutions', "Kohlrausch's law", 'Electrolysis and batteries'] },
                  { id: 'chem12-kinetics', title: 'Chemical Kinetics', topics: ['Rate of reaction', 'Factors affecting rate', 'Rate law and order', 'Integrated rate equations', 'Half-life', 'Temperature dependence and Arrhenius equation', 'Collision theory'] },
                  { id: 'chem12-surface', title: 'Surface Chemistry', topics: ['Adsorption', 'Catalysis', 'Colloids', 'Emulsions'] }
                ]
              },
              {
                id: 'inorganic', name: 'Inorganic Chemistry',
                chapters: [
                  { id: 'chem12-metallurgy', title: 'General Principles and Processes of Isolation of Elements', topics: ['Occurrence of metals', 'Concentration of ores', 'Extraction and refining', 'Thermodynamic principles of metallurgy'] },
                  { id: 'chem12-pblock', title: 'The p-Block Elements', topics: ['Group 15 elements and nitrogen family', 'Group 16 elements and oxygen family', 'Group 17 elements and halogens', 'Group 18 elements and noble gases', 'Important compounds'] },
                  { id: 'chem12-dfblock', title: 'The d- and f-Block Elements', topics: ['Transition elements', 'General properties and trends', 'Important compounds and alloys', 'Lanthanoids and actinoids'] },
                  { id: 'chem12-coordination', title: 'Coordination Compounds', topics: ["Werner's theory and nomenclature", 'Isomerism in coordination compounds', 'Bonding theories (VBT, CFT)', 'Stability and applications'] }
                ]
              },
              {
                id: 'organic', name: 'Organic Chemistry',
                chapters: [
                  { id: 'chem12-haloalkanes', title: 'Haloalkanes and Haloarenes', topics: ['Classification and nomenclature', 'Methods of preparation', 'Physical and chemical properties', 'Reactions and uses', 'Environmental effects'] },
                  { id: 'chem12-alcohols', title: 'Alcohols, Phenols and Ethers', topics: ['Classification and nomenclature', 'Preparation and properties of alcohols', 'Preparation and properties of phenols', 'Ethers'] },
                  { id: 'chem12-aldehydes', title: 'Aldehydes, Ketones and Carboxylic Acids', topics: ['Nomenclature and structure', 'Preparation and properties of aldehydes and ketones', 'Nucleophilic addition reactions', 'Carboxylic acids and derivatives'] },
                  { id: 'chem12-amines', title: 'Amines', topics: ['Classification and nomenclature', 'Preparation and properties', 'Basicity of amines', 'Diazonium salts', 'Uses'] },
                  { id: 'chem12-biomolecules', title: 'Biomolecules', topics: ['Carbohydrates', 'Proteins and enzymes', 'Vitamins', 'Nucleic acids', 'Hormones'] },
                  { id: 'chem12-polymers', title: 'Polymers', topics: ['Classification and types of polymers', 'Addition and condensation polymers', 'Natural and synthetic polymers', 'Biodegradable polymers'] },
                  { id: 'chem12-everyday', title: 'Chemistry in Everyday Life', topics: ['Drugs and medicines', 'Food preservatives', 'Cleansing agents', 'Antimicrobials'] }
                ]
              }
            ]
          }
        ]
      },
      {
        id: 'biology', name: 'Biology',
        classes: [
          {
            classNo: 11,
            streams: [
              {
                id: 'botany', name: 'Botany',
                chapters: [
                  { id: 'bio11-living', title: 'The Living World', topics: ['Characteristics of living organisms', 'Taxonomy and taxonomic hierarchy', 'Binomial nomenclature', 'Taxonomic aids (herbarium, botanical garden, museum, keys, flora, monograph)'] },
                  { id: 'bio11-biological-classification', title: 'Biological Classification', topics: ['Five kingdom classification', 'Kingdom Monera', 'Kingdom Protista', 'Kingdom Fungi', 'Viruses, viroids and lichens'] },
                  { id: 'bio11-plant-kingdom', title: 'Plant Kingdom', topics: ['Algae', 'Bryophytes', 'Pteridophytes', 'Gymnosperms', 'Angiosperms', 'Plant life cycles and alternation of generations'] },
                  { id: 'bio11-morphology', title: 'Morphology of Flowering Plants', topics: ['Root, stem and leaf', 'Inflorescence', 'Flower and fruit', 'Seed', 'Floral formulae and families'] },
                  { id: 'bio11-anatomy', title: 'Anatomy of Flowering Plants', topics: ['Plant tissues', 'Tissue systems', 'Anatomical differences in monocots and dicots', 'Secondary growth'] },
                  { id: 'bio11-cell', title: 'Cell: The Unit of Life', topics: ['Cell theory', 'Prokaryotic and eukaryotic cells', 'Cell membrane and organelles', 'Nucleus', 'Chromosomes'] },
                  { id: 'bio11-biomolecules', title: 'Biomolecules', topics: ['Chemical composition of living cells', 'Carbohydrates, proteins, lipids and nucleic acids', 'Enzymes'] },
                  { id: 'bio-cell-cycle', title: 'Cell Cycle and Cell Division', topics: ['Cell cycle phases', 'Mitosis', 'Meiosis', 'Significance of cell division'] },
                  { id: 'bio11-photosynthesis', title: 'Photosynthesis in Higher Plants', topics: ['Photosynthetic pigments', 'Light reactions', 'Calvin cycle', 'C4 and CAM pathways', 'Photorespiration', 'Factors affecting photosynthesis'] },
                  { id: 'bio11-respiration', title: 'Respiration in Plants', topics: ['Glycolysis', 'Fermentation', 'Aerobic respiration', 'Electron transport chain', 'Oxidative phosphorylation', 'Respiratory quotient'] },
                  { id: 'bio11-growth', title: 'Plant Growth and Development', topics: ['Growth and development stages', 'Plant growth regulators', 'Photoperiodism', 'Vernalisation', 'Seed dormancy'] },
                  { id: 'bio11-transport', title: 'Transport in Plants', topics: ['Diffusion and osmosis', 'Water potential', 'Transpiration', 'Phloem transport'] },
                  { id: 'bio11-mineral', title: 'Mineral Nutrition', topics: ['Macro and micronutrients', 'Role of essential elements', 'Deficiency symptoms', 'Nitrogen metabolism'] }
                ]
              },
              {
                id: 'zoology', name: 'Zoology',
                chapters: [
                  { id: 'bio11-animal-kingdom', title: 'Animal Kingdom', topics: ['Classification of animals', 'Phylum Porifera to Chordata', 'Characteristics and examples'] },
                  { id: 'bio11-animal-organisation', title: 'Structural Organisation in Animals', topics: ['Animal tissues', 'Morphology and anatomy of frog', 'Organ systems in insects', 'Organ systems and examples'] },
                  { id: 'bio11-digestion', title: 'Digestion and Absorption', topics: ['Alimentary canal', 'Digestive glands', 'Digestion and absorption of carbohydrates, proteins and fats', 'Disorders of digestive system'] },
                  { id: 'bio11-breathing', title: 'Breathing and Exchange of Gases', topics: ['Respiratory organs', 'Mechanism of breathing', 'Gas exchange and transport', 'Respiratory disorders'] },
                  { id: 'bio11-circulation', title: 'Body Fluids and Circulation', topics: ['Blood and blood groups', 'Blood clotting', 'Heart and cardiac cycle', 'Blood vessels', 'Lymphatic system', 'Disorders of circulatory system'] },
                  { id: 'bio11-excretion', title: 'Excretory Products and Their Elimination', topics: ['Excretory products', 'Organs of excretion', 'Urine formation', 'Regulation of kidney function', 'Disorders of excretory system'] },
                  { id: 'bio11-locomotion', title: 'Locomotion and Movement', topics: ['Skeletal system', 'Bones and joints', 'Muscle structure and contraction', 'Disorders of muscular and skeletal systems'] },
                  { id: 'bio11-neural', title: 'Neural Control and Coordination', topics: ['Nervous tissue', 'Neurons and nerve impulses', 'Central nervous system', 'Peripheral nervous system', 'Sense organs'] },
                  { id: 'bio11-chemical', title: 'Chemical Coordination and Integration', topics: ['Endocrine glands', 'Hormones and their functions', 'Mechanism of hormone action', 'Hormonal disorders'] }
                ]
              }
            ]
          },
          {
            classNo: 12,
            streams: [
              {
                id: 'botany', name: 'Botany',
                chapters: [
                  { id: 'bio12-sexual-repro', title: 'Sexual Reproduction in Flowering Plants', topics: ['Flower structure', 'Microsporogenesis and megasporogenesis', 'Pollination and fertilisation', 'Post-fertilisation events', 'Apomixis and polyembryony'] },
                  { id: 'bio12-inheritance', title: 'Principles of Inheritance and Variation', topics: ["Mendel's laws", 'Incomplete dominance and codominance', 'Chromosomal theory of inheritance', 'Linkage and crossing over', 'Sex determination', 'Mutation and genetic disorders'] },
                  { id: 'bio12-molecular', title: 'Molecular Basis of Inheritance', topics: ['DNA structure and packaging', 'DNA replication', 'Transcription and translation', 'Genetic code', 'Gene expression and regulation', 'Human genome project', 'DNA fingerprinting'] },
                  { id: 'bio12-evolution', title: 'Evolution', topics: ['Origin of life', 'Evidence for evolution', "Darwin's theory", 'Adaptive radiation', 'Hardy-Weinberg principle', 'Human evolution'] },
                  { id: 'bio12-microbes', title: 'Microbes in Human Welfare', topics: ['Biocontrol', 'Microbes in food and industrial production', 'Sewage treatment', 'Biogas', 'Microbes as biofertilisers'] },
                  { id: 'bio12-biotech-principles', title: 'Biotechnology: Principles and Processes', topics: ['Principles of biotechnology', 'Tools of recombinant DNA technology', 'Processes of recombinant DNA technology'] },
                  { id: 'bio12-biotech-applications', title: 'Biotechnology and its Applications', topics: ['Biotechnological applications in agriculture', 'Applications in medicine', 'Transgenic animals', 'Ethical issues'] },
                  { id: 'bio12-populations', title: 'Organisms and Populations', topics: ['Organisms and environment', 'Population growth and interactions', 'Adaptation'] },
                  { id: 'bio12-ecosystem', title: 'Ecosystem', topics: ['Components and functions of ecosystem', 'Energy flow', 'Ecological pyramids', 'Ecological succession', 'Nutrient cycling'] },
                  { id: 'bio12-biodiversity', title: 'Biodiversity and Conservation', topics: ['Biodiversity patterns', 'Loss of biodiversity', 'Conservation strategies', 'In-situ and ex-situ conservation'] },
                  { id: 'bio12-repro-organisms', title: 'Reproduction in Organisms', topics: ['Asexual and sexual reproduction', 'Life span of organisms', 'Reproductive cycles'] },
                  { id: 'bio12-food-production', title: 'Strategies for Enhancement in Food Production', topics: ['Animal husbandry', 'Plant breeding', 'Single cell protein', 'Tissue culture'] },
                  { id: 'bio12-environmental', title: 'Environmental Issues', topics: ['Air and water pollution', 'Greenhouse effect', 'Ozone depletion', 'Solid waste management'] }
                ]
              },
              {
                id: 'zoology', name: 'Zoology',
                chapters: [
                  { id: 'bio12-human-repro', title: 'Human Reproduction', topics: ['Male and female reproductive systems', 'Gametogenesis', 'Menstrual cycle', 'Fertilisation and implantation', 'Pregnancy and parturition', 'Lactation'] },
                  { id: 'bio12-reproductive-health', title: 'Reproductive Health', topics: ['Reproductive health and population', 'Contraception', 'MTP and amniocentesis', 'Infertility and assisted reproductive technologies'] },
                  { id: 'bio12-health', title: 'Human Health and Disease', topics: ['Immunity', 'AIDS, cancer and other diseases', 'Common human diseases', 'Drugs and alcohol abuse'] }
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  let custom = loadCustom();
  let tree = null;
  let index = {};

  function rebuild() {
    const topicAdds = {};
    custom.topics.forEach(t => {
      if (!t || !t.chapterId || !String(t.title || '').trim()) return;
      (topicAdds[t.chapterId] = topicAdds[t.chapterId] || []).push(String(t.title).trim());
    });
    index = {};
    tree = {
      id: RAW.id,
      name: RAW.name,
      subjects: RAW.subjects.map(sub => ({
        id: sub.id,
        name: sub.name,
        classes: sub.classes.map(cls => ({
          classNo: cls.classNo,
          streams: cls.streams.map(st => ({
            id: st.id,
            name: st.name,
            chapters: st.chapters.map(ch => {
              const topics = (ch.topics || []).concat(topicAdds[ch.id] || []);
              const out = {
                id: ch.id, title: ch.title, topics: topics.slice(),
                subjectId: sub.id, subject: sub.name,
                classNo: cls.classNo, streamId: st.id, stream: st.name,
                custom: false
              };
              index[out.id] = out;
              return out;
            })
          }))
        }))
      }))
    };
    // Add custom chapters (persisted, no rebuild required).
    custom.chapters.forEach(ch => {
      if (!ch || !ch.id || index[ch.id]) return;
      const subj = tree.subjects.find(s => s.id === ch.subjectId);
      if (!subj) return;
      const cls = subj.classes.find(c => c.classNo === +ch.classNo);
      if (!cls) return;
      const st = cls.streams.find(s => s.id === ch.streamId) || cls.streams[0];
      if (!st) return;
      const topics = (Array.isArray(ch.topics) ? ch.topics : []).map(String).concat(topicAdds[ch.id] || []);
      const out = {
        id: ch.id, title: String(ch.title || 'Untitled chapter'), topics,
        subjectId: subj.id, subject: subj.name,
        classNo: cls.classNo, streamId: st.id, stream: st.name,
        custom: true
      };
      st.chapters.push(out);
      index[out.id] = out;
    });
  }

  function persist() { saveCustom(); rebuild(); }

  function getSubjects() { return tree.subjects; }
  function allChapters() { return Object.keys(index).map(k => index[k]); }
  function getChapter(id) { return index[id] || null; }

  function addChapter(data) {
    data = data || {};
    const title = String(data.title || '').trim();
    if (!title) return null;
    const subj = tree.subjects.find(s => s.id === data.subjectId) || null;
    if (!subj) return null;
    const cls = subj.classes.find(c => c.classNo === +data.classNo) || null;
    if (!cls) return null;
    const st = cls.streams.find(s => s.id === data.streamId) || cls.streams[0] || null;
    if (!st) return null;
    if (allChapters().some(c => c.title.toLowerCase() === title.toLowerCase() && c.subjectId === subj.id && c.classNo === cls.classNo && c.streamId === st.id)) {
      return null;
    }
    const base = `custom-${subj.id}-${cls.classNo}-${st.id}-${slug(title)}`;
    let id = base, n = 2;
    while (getChapter(id)) { id = base + '-' + n++; }
    const topics = Array.isArray(data.topics)
      ? data.topics.map(t => String(t).trim()).filter(Boolean)
      : String(data.topics || '').split(/[\n,]/).map(t => t.trim()).filter(Boolean);
    custom.chapters.push({ id, subjectId: subj.id, classNo: cls.classNo, streamId: st.id, title, topics });
    persist();
    return getChapter(id);
  }

  function addTopic(chapterId, title) {
    const ch = getChapter(chapterId), t = String(title || '').trim();
    if (!ch || !t) return false;
    if (ch.topics.some(x => String(x).toLowerCase() === t.toLowerCase())) return false;
    custom.topics.push({ chapterId, title: t });
    persist();
    return true;
  }

  rebuild();

  window.CC_SYLLABUS = {
    get id() { return tree.id; },
    get name() { return tree.name; },
    getSubjects, allChapters, getChapter, addChapter, addTopic,
    getCustomData: () => JSON.parse(JSON.stringify(custom)),
    replaceCustomData(data) {
      custom = {
        chapters: data && Array.isArray(data.chapters) ? data.chapters : [],
        topics: data && Array.isArray(data.topics) ? data.topics : []
      };
      persist(); rebuild();
      return custom;
    },
    getChapterCount: () => allChapters().length,
    getTopicCount: () => allChapters().reduce((n, c) => n + c.topics.length, 0),
    getStream(subjectId, classNo, streamId) {
      const subj = tree.subjects.find(s => s.id === subjectId); if (!subj) return null;
      const cls = subj.classes.find(c => c.classNo === +classNo); if (!cls) return null;
      return cls.streams.find(s => s.id === streamId) || cls.streams[0] || null;
    }
  };
})();
