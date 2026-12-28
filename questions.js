(function(){
  const RAW = [
    { id:'bio-cell-cycle', subject:'Biology', title:'Cell Cycle and Cell Division', items:[
      ['During which phase of the cell cycle does DNA replication occur in eukaryotic cells?',['G1 phase','S phase','G2 phase','M phase'],1,'DNA synthesis occurs exclusively in the S phase, doubling DNA content from 2C to 4C.','easy'],
      ['If a diploid cell has 2n = 20 chromosomes and 2C DNA at G1, what are the values after S phase?',['40 chromosomes, 4C DNA','20 chromosomes, 4C DNA','20 chromosomes, 2C DNA','10 chromosomes, 4C DNA'],1,'After S phase, DNA doubles to 4C while chromosome number stays 20 (sister chromatids stay joined).','medium'],
      ['Cells that do not divide further exit G1 phase to enter an inactive stage called:',['G2 phase','S phase','G0 (quiescent) stage','Prophase'],2,'Cells like heart cells exit G1 into G0, remaining metabolically active without dividing.','easy'],
      ['Which stage of mitosis is best to study the morphology of chromosomes?',['Prophase','Metaphase','Anaphase','Telophase'],1,'At metaphase, chromosomes are fully condensed and aligned clearly on the equatorial plate.','medium'],
      ['Which stage of mitosis is best suited to study the shape (V, L, J, I) of chromosomes?',['Prophase','Metaphase','Anaphase','Telophase'],2,'In anaphase, centromeres split and chromatids move to opposite poles, revealing chromosome shapes.','medium'],
      ['Spindle fibres attach to which disc-shaped structure on the centromere surface?',['Chiasmata','Kinetochore','Telomere','Synaptonemal complex'],1,'Kinetochores are protein discs on centromeres where spindle microtubules attach.','easy'],
      ['In animal cells during S phase, DNA replicates in the nucleus while centriole duplicates in the:',['Nucleolus','Mitochondria','Cytoplasm','Endoplasmic reticulum'],2,'During S phase in animal cells, centriole duplication occurs in the cytoplasm.','medium'],
      ['Liquid endosperm in coconut is a syncytium formed due to:',['Karyokinesis not followed by cytokinesis','Cytokinesis not followed by karyokinesis','No DNA replication in S phase','Failure of spindle formation'],0,'Nuclear division (karyokinesis) without cytoplasmic division (cytokinesis) creates a syncytium.','hard'],
      ['How does cytokinesis in plant cells differ from animal cells?',['Plant cells form a cleavage furrow','Plant cells form a cell plate centrifugally from center outward','Animal cells form a middle lamella first','Plant cells skip cytokinesis'],1,'Due to rigid cell walls, plant cells build a cell plate starting at the center and growing outward.','medium'],
      ['Crossing over between non-sister chromatids of homologous chromosomes occurs in:',['Leptotene','Zygotene','Pachytene','Diakinesis'],2,'Crossing over takes place during Pachytene of Prophase I, mediated by recombinase.','easy'],
      ['The synaptonemal complex is formed during which substage of Prophase I?',['Leptotene','Zygotene','Diplotene','Diakinesis'],1,'During Zygotene, homologous chromosomes pair (synapsis) and form the synaptonemal complex.','medium'],
      ['Dissolution of the synaptonemal complex and X-shaped chiasmata formation mark:',['Pachytene','Diplotene','Zygotene','Leptotene'],1,'Diplotene begins with synaptonemal complex dissolution, leaving X-shaped chiasmata.','medium'],
      ['Terminalisation of chiasmata is completed during which stage of Meiosis I?',['Pachytene','Diplotene','Diakinesis','Metaphase I'],2,'Diakinesis marks terminalisation of chiasmata and breakdown of the nuclear envelope.','hard'],
      ['Which key event differentiates Anaphase I of meiosis from Anaphase of mitosis?',['Centromeres split in Anaphase I','Homologous chromosomes separate while sister chromatids stay attached','Sister chromatids separate in Anaphase I','DNA replicates in Anaphase I'],1,'In Anaphase I, homologous chromosomes separate while centromeres do not split.','hard'],
      ['Simultaneous splitting of the centromere of each chromosome in meiosis occurs in:',['Anaphase I','Metaphase I','Anaphase II','Telophase I'],2,'Anaphase II involves centromere splitting so sister chromatids move to opposite poles.','medium'],
      ['What is true about interkinesis (between Meiosis I and Meiosis II)?',['DNA replicates again','It is long-lasting','There is no DNA replication during interkinesis','Synapsis repeats'],2,'Interkinesis is a short stage between Meiosis I and II with NO DNA replication.','medium'],
      ['In oocytes of some vertebrates, which substage of Prophase I can last for months or years?',['Leptotene','Zygotene','Pachytene','Diplotene'],3,'In some vertebrate oocytes, diplotene (dictyotene) can remain arrested for months or years.','hard'],
      ['How many successive generations of mitosis are needed to produce 128 cells from 1 parent cell?',['6','7','64','127'],1,'Each mitotic cycle doubles cells (2^n). Since 2^7 = 128, it takes 7 generations.','hard'],
      ['Which enzyme mediates crossing over during Pachytene?',['DNA polymerase','Helicase','Recombinase','Ligase'],2,'Crossing over is an enzyme-mediated process driven by recombinase.','easy'],
      ['By the end of mitotic Prophase, which cellular structures disappear under the microscope?',['Mitochondria & plastids','Golgi, ER, nucleolus & nuclear envelope','Plasma membrane & ribosomes','Centrosomes & kinetochores'],1,'At the end of prophase, Golgi complexes, ER, nucleolus, and nuclear envelope disappear.','easy']
    ]},
    { id:'chem-atom', subject:'Chemistry', title:'Structure of Atom', items:[
      ['Which quantum number determines the 3D shape of an orbital?',['Principal (n)','Azimuthal (l)','Magnetic (m)','Spin (s)'],1,'Azimuthal quantum number (l) defines orbital shape (s, p, d, f).','easy'],
      ['Total number of radial nodes in a 4p orbital is:',['1','2','3','4'],1,'Radial nodes = n - l - 1 = 4 - 1 - 1 = 2.','medium'],
      ['Heisenberg uncertainty principle states you cannot simultaneously measure exact:',['Mass and charge','Position and momentum','Energy and frequency','Velocity and wavelength'],1,'Δx · Δp ≥ h / 4π limits simultaneous measurement of position and momentum.','easy'],
      ['Which set of quantum numbers is NOT possible?',['n=3, l=2, m=-2, s=+1/2','n=4, l=0, m=0, s=-1/2','n=3, l=3, m=-1, s=+1/2','n=2, l=1, m=0, s=-1/2'],2,'l ranges from 0 to (n-1), so for n=3, l cannot equal 3.','medium'],
      ['Energy ratio of 1st Bohr orbit of H to 2nd Bohr orbit of He+ is:',['1 : 1','1 : 4','4 : 1','1 : 2'],0,'E_n = -13.6(Z²/n²). For H (1²/1²) and He+ (2²/2²), both equal -13.6 eV -> 1:1.','hard'],
      ['Maximum electrons in a subshell with l = 3 is:',['6','10','14','18'],2,'l=3 is the f-subshell with 7 orbitals, holding up to 14 electrons.','medium'],
      ['If electrons drop from n=4 to n=2 in hydrogen, how many distinct spectral lines are emitted?',['3','4','6','2'],0,'Number of lines = (4-2)(4-2+1)/2 = 3 lines (4→2, 4→3, 3→2).','hard'],
      ['Pairing in degenerate orbitals waits until each is singly occupied according to:',['Aufbau principle','Pauli principle','Hund’s rule','Bohr postulate'],2,'Hund’s rule states orbitals are singly occupied before pairing begins.','easy'],
      ['Which pair represents isoelectronic species?',['CO and NO+','Na+ and Cl-','O2- and S2-','Ca2+ and Mg2+'],0,'CO (6+8=14 e-) and NO+ (7+8-1=14 e-) both have 14 electrons.','medium'],
      ['In photoelectric effect, kinetic energy of photoelectrons depends directly on:',['Light intensity','Frequency above threshold','Plate area','Exposure time'],1,'By KE = hν - hν₀, maximum KE increases linearly with frequency above threshold.','hard']
    ]},
    { id:'phy-kin', subject:'Physics', title:'Kinematics & Motion', items:[
      ['The area under a velocity–time graph represents:',['Acceleration','Displacement','Jerk','Speed'],1,'Integrating velocity over time (area under v-t curve) gives displacement.','easy'],
      ['At the highest point of a projectile, the angle between velocity and acceleration is:',['0°','45°','90°','180°'],2,'At the peak, velocity is horizontal and gravity g acts vertically (90°).','medium'],
      ['Maximum horizontal range of a projectile occurs at projection angle:',['30°','45°','60°','90°'],1,'R = u²sin(2θ)/g is maximum when sin(2θ)=1, i.e., θ = 45°.','medium'],
      ['Starting from rest with uniform acceleration, distance ratio in 1st, 2nd, 3rd sec is:',['1 : 2 : 3','1 : 4 : 9','1 : 3 : 5','1 : 1 : 1'],2,'s_n = (a/2)(2n-1) gives Galileo’s odd number ratio 1 : 3 : 5.','easy'],
      ['Car travels half distance at 40 km/h and half at 60 km/h. Average speed is:',['50 km/h','48 km/h','52 km/h','45 km/h'],1,'Harmonic mean 2v₁v₂/(v₁+v₂) = 4800/100 = 48 km/h.','hard'],
      ['Two stones dropped from heights h and 4h take time in the ratio:',['1 : 4','1 : 2','2 : 1','1 : 16'],1,'Since t ∝ √h, ratio is √h : √(4h) = 1 : 2.','medium'],
      ['If projectile range is 4√3 times maximum height, angle of projection is:',['30°','45°','60°','15°'],0,'R/H = 4 cot θ = 4√3 => cot θ = √3 => θ = 30°.','hard'],
      ['Which can be zero while a particle is in motion for a non-zero time?',['Distance','Speed at every instant','Average velocity','Path length'],2,'Returning to start makes displacement—and average velocity—zero.','easy'],
      ['Slope of a displacement–time graph at an instant gives:',['Average acceleration','Instantaneous velocity','Net force','Impulse'],1,'Slope dx/dt equals instantaneous velocity.','medium'],
      ['Boat speed is 5 m/s in still water, river flows at 3 m/s. Min time to cross 100 m:',['20 s','25 s','33.3 s','12.5 s'],0,'Steering perpendicular gives t_min = width / v_boat = 100 / 5 = 20 s.','hard']
    ]}
  ];
if (Array.isArray(window.EXTRA_CHAPTERS)) RAW.push(...window.EXTRA_CHAPTERS);
  window.CC_CHAPTERS = RAW.map(c => ({ ...c, questions: c.items.map((it, i) => ({ id:`${c.id}-${i}`, q:it[0], opts:it[1], ans:it[2], exp:it[3], diff:it[4] })) }));
  window.CC_GET_CH = id => window.CC_CHAPTERS.find(c => c.id === id) || window.CC_CHAPTERS[0];
})();
// END OF QUESTIONS
