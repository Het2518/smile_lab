export const FALLBACK_BOOTSTRAP = {
  settings: {
    labName: 'Signal and Medical Image Learning Lab',
    shortName: 'SMILE Lab',
    institution: 'Dhirubhai Ambani University (formerly DA-IICT)',
    location: 'Gandhinagar, Gujarat, India',
    logoUrl: '/logo.png',
    tickerItems: [
      'PhD admissions open in AI for Healthcare (Winter 2026–27): up to 2 positions, apply by 30 November 2026',
      'Paper accepted at ICVGIP 2026: Explainable ECG Image Classification through Waveform Reconstruction',
      'EksoNR Gait Rehabilitation study published in Disability and Rehabilitation (2026)',
    ],
    hero: {
      heading: 'Signal and Medical Image Learning Lab',
      description:
        'We build trustworthy AI for healthcare: decoding muscle, cardiac, neural, and movement signals alongside medical images so clinical diagnosis and rehabilitation are faster, fairer, and explainable.',
      slides: [
        {
          imageUrl: '/uploads/seed/g1.jpg',
          title: 'National AI & Computational Thinking Initiatives',
          caption: 'Launch of the CT & AI Curriculum for Classes III–VIII, Vigyan Bhawan, New Delhi (April 2026)',
          ctaLabel: 'Explore Research & Projects',
          ctaHref: '/research',
        },
        {
          imageUrl: '/uploads/seed/g3.jpg',
          title: 'AI for Healthcare, Biosignals & Rehabilitation',
          caption: '47th IEEE EMBS International Conference (EMBC 2025), Copenhagen, Denmark',
          ctaLabel: 'Browse Publications',
          ctaHref: '/publications',
        },
        {
          imageUrl: '/uploads/seed/g5.jpg',
          title: 'Brain-Computer Interfaces & Wearable Sensing',
          caption: 'Evaluating wearable EEG and multi-channel neuromuscular telemetry systems',
          ctaLabel: 'View Open Positions',
          ctaHref: '/openings',
        },
        {
          imageUrl: '/uploads/seed/g4.jpg',
          title: 'International Research Collaboration',
          caption: 'SMILE Lab with international biomedical engineering researchers at IEEE EMBC 2025',
          ctaLabel: 'Meet Our Team',
          ctaHref: '/people',
        },
        {
          imageUrl: '/uploads/seed/g2.jpg',
          title: 'Translational Biomedical Publications',
          caption: 'Connecting academic signal intelligence with clinical diagnostics and rehabilitation',
          ctaLabel: 'Latest News',
          ctaHref: '/news',
        },
      ],
    },
    openingBanner: {
      isActive: true,
      badge: 'Current opening',
      title: 'PhD Admissions Open: AI for Healthcare',
      subtitle:
        'Winter 2026–27 · PhD (Regular and Part-Time) · School of Technology, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      description:
        'The SMILe Lab invites applications from motivated researchers interested in AI for healthcare, biomedical signal processing, BCI, and medical imaging.',
      researchAreas: [
        'AI and deep learning for biomedical signal processing (sEMG / ECG / EEG)',
        'Motor imagery and brain-computer interfaces (BCI)',
        'EMG-based speech recognition and silent speech interfaces',
        'Tiny object detection and medical image analysis',
      ],
      positions: 'Up to 2 PhD scholars (+ M.Tech / B.Tech / Internships)',
      mentor: 'Dr. Ankit Vijayvargiya',
      stipend: '₹35,000/month for the first 2 years, ₹40,000/month for the next 3 years',
      deadlineText: '30 November 2026',
      applyUrl: 'https://lnkd.in/d-r37Dcz',
      contactEmail: 'ankit_vijayvargiya@dau.ac.in',
      facultyProfileUrl: 'https://daiict.ac.in/faculty/ankit-vijayvargiya',
    },
    about: {
      overview:
        'The Signal and Medical Image Learning Lab (SMILe Lab) at Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar, conducts interdisciplinary research at the intersection of biomedical signal processing, medical imaging, wearable sensor intelligence, and explainable artificial intelligence.',
      vision:
        'To advance trustworthy, clinically interpretable AI systems that transform physiological signal understanding, neuro-rehabilitation, and accessible healthcare diagnostics.',
      mission:
        'Design mathematically grounded signal processing, deep learning, and explainable AI methods spanning surface EMG, ECG, EEG, gait kinematics, and medical imaging — validated for real-world clinical and assistive deployments.',
      objectives: [
        'Develop explainable and noise-resilient deep learning pipelines for sEMG, ECG, and EEG signals.',
        'Advance data-driven gait modeling and baseline familiarization protocols for robotic exoskeleton rehabilitation.',
        'Build clinically interpretable medical imaging and tiny object detection models for clinical screening.',
        'Enable silent speech interfaces, motor imagery BCIs, and assistive human-machine interaction systems.',
      ],
    },
    contact: {
      email: 'ankit_vijayvargiya@dau.ac.in',
      phone: '079-68261628',
      office: '#4205, Faculty Block 4, DAU, Gandhinagar',
      address:
        '#4205, Faculty Block 4, Dhirubhai Ambani University, near Indroda Circle, Gandhinagar, Gujarat 382007, India',
      mapEmbedUrl:
        'https://www.google.com/maps?q=Dhirubhai+Ambani+Institute+of+Information+and+Communication+Technology+Gandhinagar&output=embed',
      collaborationIntro:
        'We welcome motivated PhD, M.Tech, and B.Tech students as well as clinical and academic research collaborators.',
    },
    footer: {
      copyrightText: '© 2026 Signal and Medical Image Learning Lab (SMILe), Dhirubhai Ambani University',
    },
  },
  navigation: {
    header: [
      { label: 'Home', path: '/' },
      { label: 'People', path: '/people' },
      { label: 'Research & Projects', path: '/research' },
      { label: 'Publications', path: '/publications' },
      { label: 'News', path: '/news' },
      { label: 'Activities', path: '/activities' },
      { label: 'Openings', path: '/openings' },
      { label: 'Contact', path: '/contact' },
    ],
    footer: [
      { label: 'Home', path: '/' },
      { label: 'People', path: '/people' },
      { label: 'Research & Projects', path: '/research' },
      { label: 'Publications', path: '/publications' },
      { label: 'News', path: '/news' },
      { label: 'Activities', path: '/activities' },
      { label: 'Openings', path: '/openings' },
      { label: 'Contact', path: '/contact' },
    ],
  },
  researchAreas: [
    {
      _id: 'area-har',
      slug: 'human-activity-recognition',
      title: 'Human Activity Recognition (HAR)',
      shortTitle: 'HAR',
      summary:
        'Lower-limb locomotion, hand gesture, and fine finger movement classification using surface EMG, graph neural networks, and wearable inertial sensors.',
      introduction:
        'Automated recognition of human locomotion and upper-limb gestures powers neuro-prosthetics, ergonomic screening, and assistive rehabilitation robotics.',
      motivation:
        'Muscle activation signals vary across speeds, inclines, fatigue, and subjects, requiring correlation-aware and explainable models.',
      objectives: [
        'Classify sitting, standing, walking, stair ascent/descent, and ramp locomotion from lower-limb sEMG.',
        'Model inter-muscle dependencies using Pearson Correlation Graph Neural Networks (PC-GNN).',
        'Optimize hand gesture and finger movement classification via L-SHADE and XAI feature selection.',
      ],
      keywords: ['HAR', 'sEMG', 'PC-GNN', 'Hand Gestures', 'Wearable IMU'],
    },
    {
      _id: 'area-ecg',
      slug: 'ecg-and-biomedical-signal-processing',
      title: 'ECG and Biomedical Signal Processing',
      shortTitle: 'ECG & Biosignals',
      summary:
        'Signal decontamination, hybrid wavelet-EMD decomposition, and explainable ECG waveform reconstruction from clinical paper scans and raw sensors.',
      introduction:
        'Physiological signals (ECG, sEMG) are routinely corrupted by baseline wander, motion artifacts, or stored only as clinical printout scans.',
      objectives: [
        'Reconstruct diagnostic 1D ECG waveforms from clinical ECG images for explainable cardiac classification.',
        'Decontaminate noisy sEMG signals via Supervised Deep Q-Networks (supDQN).',
        'Apply hybrid WD-EEMD & S-WD-EEMD pipelines for imbalanced neuromuscular datasets.',
      ],
      keywords: ['ECG', 'sEMG', 'Waveform Reconstruction', 'WD-EEMD', 'supDQN'],
    },
    {
      _id: 'area-bci',
      slug: 'brain-computer-interface',
      title: 'Brain-Computer Interface (BCI)',
      shortTitle: 'BCI & Neuro-AI',
      summary:
        'Motor imagery EEG decoding, silent speech EMG interfaces, and non-invasive neuro-rehabilitation pipelines for assistive communication and control.',
      coverImageUrl: '/uploads/seed/g5.jpg',
      objectives: [
        'Develop motor imagery EEG classification pipelines for neuro-rehabilitation and assistive control.',
        'Investigate surface EMG-based silent speech recognition interfaces.',
      ],
      keywords: ['BCI', 'Motor Imagery', 'EEG', 'Silent Speech', 'Neuro-AI'],
    },
    {
      _id: 'area-tiny',
      slug: 'tiny-object-detection',
      title: 'Tiny Object Detection',
      shortTitle: 'Tiny Object Detection',
      summary:
        'High-precision detection and localization of small-scale anatomical anomalies and fine visual targets in medical and real-world imagery.',
      objectives: [
        'Design multi-scale feature preservation and attention modules for small-target localization.',
        'Improve detection sensitivity in medical radiographs and cluttered visual scenes.',
      ],
      keywords: ['Tiny Object Detection', 'Computer Vision', 'Medical Imaging', 'ROI Localization'],
    },
    {
      _id: 'area-rehab',
      slug: 'neural-rehabilitation',
      title: 'Neural Rehabilitation & Gait Analysis',
      shortTitle: 'Neural Rehab & Gait',
      summary:
        'Robotic exoskeleton therapy (EksoNR) outcome modeling, continuous gait trajectory synthesis (BAYES-GAIT), and knee abnormality screening.',
      coverImageUrl: '/uploads/seed/g3.jpg',
      objectives: [
        'Quantify EksoNR rehabilitation outcomes across progressive vs. non-progressive neurological impairments.',
        'Synthesize continuous gait reference trajectories across speeds and inclines via Bayesian deep learning.',
      ],
      keywords: ['EksoNR', 'Gait Analysis', 'BAYES-GAIT', 'Exoskeleton'],
    },
    {
      _id: 'area-medimg',
      slug: 'assistive-healthcare-technologies',
      title: 'Medical Imaging & Explainable Health AI',
      shortTitle: 'Medical Imaging & XAI',
      summary:
        'Pediatric chest X-ray diagnosis for bronchiolitis and pneumonia, Alzheimer’s MRI comparison, and LIME-based clinical risk scoring.',
      objectives: [
        'Classify pediatric chest radiographs for bronchiolitis and pneumonia.',
        'Build LIME-explainable clinical risk models for chronic kidney disease and diagnostic imaging.',
      ],
      keywords: ['Chest X-ray', 'XAI', 'LIME', 'Clinical AI'],
    },
  ],
  featuredProjects: [
    {
      _id: 'proj-har-xai',
      slug: 'hardware-xai-semg-har',
      title: 'Hardware Implementation & Explainable-AI for Lower-Limb sEMG Human Activity Recognition',
      status: 'ongoing',
      overview:
        'Custom multi-channel surface EMG acquisition hardware integrated with Pearson Correlation Graph Neural Networks (PC-GNN) and LIME/XAI attribution for lower-limb activity recognition.',
      methodology: 'Hardware sEMG front-end co-designed with hybrid WD-EEMD decomposition and graph neural classification.',
      technologies: ['sEMG Hardware', 'PC-GNN', 'PyTorch', 'Explainable AI', 'WD-EEMD'],
      researchAreaIds: [{ _id: 'area-har', slug: 'human-activity-recognition' }],
    },
    {
      _id: 'proj-ecg-recon',
      slug: 'explainable-ecg-waveform-reconstruction',
      title: 'From Pixels to Measurements: Explainable ECG Image Classification via Waveform Reconstruction',
      status: 'ongoing',
      overview:
        'Reconstructing calibrated 1D cardiac lead waveforms from clinical paper/image ECG scans to enable transparent, measurement-grounded cardiac diagnosis.',
      methodology: 'Computer vision grid/trace extraction coupled with 1D signal reconstruction and explainable cardiac classification.',
      technologies: ['ECG Signal Processing', 'Waveform Reconstruction', 'Computer Vision', 'Explainable AI'],
      researchAreaIds: [{ _id: 'area-ecg', slug: 'ecg-and-biomedical-signal-processing' }],
    },
    {
      _id: 'proj-bci-ss',
      slug: 'bci-motor-imagery-and-silent-speech',
      title: 'Motor Imagery Brain-Computer Interfaces & EMG Silent Speech Recognition',
      status: 'ongoing',
      overview:
        'Developing non-invasive motor imagery EEG decoding and surface EMG-based silent speech recognition pipelines for neuro-rehabilitation and assistive communication.',
      methodology: 'Spectral-spatial EEG feature learning and multi-channel neuromuscular pattern decoding.',
      technologies: ['Wearable EEG', 'Motor Imagery BCI', 'Silent Speech sEMG', 'Deep Learning'],
      coverImageUrl: '/uploads/seed/g5.jpg',
      researchAreaIds: [{ _id: 'area-bci', slug: 'brain-computer-interface' }],
    },
    {
      _id: 'proj-tiny-od',
      slug: 'tiny-object-detection-clinical-vision',
      title: 'Tiny Object Detection & Small-Scale Anomaly Localization in Visual Diagnostics',
      status: 'ongoing',
      overview:
        'High-resolution feature preservation and attention-guided localization for detecting tiny objects and subtle pathological regions in medical and complex imagery.',
      methodology: 'Multi-scale feature fusion, high-resolution attention mechanisms, and lightweight detection heads.',
      technologies: ['Tiny Object Detection', 'Deep Learning', 'Feature Pyramid Networks', 'Medical Imaging'],
      researchAreaIds: [{ _id: 'area-tiny', slug: 'tiny-object-detection' }],
    },
    {
      _id: 'proj-eksonr',
      slug: 'eksonr-robotic-gait-rehabilitation',
      title: 'Data-Driven Gait Rehabilitation & Familiarization Modeling with EksoNR Exoskeletons',
      status: 'completed',
      overview:
        'Exploratory clinical and machine-learning investigation of EksoNR robotic exoskeleton therapy outcomes and familiarization baseline sessions in neurological patients.',
      methodology: 'Longitudinal clinical gait telemetry and Bayesian trajectory modeling initiated under the NeuroInsight MSCA fellowship at Dublin City University.',
      technologies: ['EksoNR Telemetry', 'BAYES-GAIT', 'Gait Kinematics', 'Python'],
      coverImageUrl: '/uploads/seed/g3.jpg',
      researchAreaIds: [{ _id: 'area-rehab', slug: 'neural-rehabilitation' }],
    },
  ],
  featuredPublications: [
    {
      _id: 'pub-eksonr-2026',
      category: 'Journal',
      year: 2026,
      title:
        'Gait Rehabilitation Outcomes with EksoNR: An Exploratory Study Comparing Progressive vs. Non-Progressive Neurological Impairments',
      authors: ['A. Vijayvargiya', 'R. Langan', 'D. Byrne', 'R. Kumar', 'K. Moran'],
      venue: 'Disability and Rehabilitation, Taylor & Francis',
      doi: '10.1080/09638288.2026.2635931',
    },
    {
      _id: 'pub-bayes-2026',
      category: 'Journal',
      year: 2026,
      title:
        'BAYES-GAIT: A Bayesian Deep Neural Network for Continuous Gait Reference Trajectory Generation Using an Enhanced Loss Function',
      authors: ['B. Singh', 'A. Vijayvargiya', 'Patel', 'R. Kumar'],
      venue: 'IEEE Access',
      doi: '10.1109/ACCESS.2026.3668233',
    },
    {
      _id: 'pub-lshade-2025',
      category: 'Journal',
      year: 2025,
      title: 'L-SHADE Optimized Learning Framework for sEMG Hand Gesture Recognition',
      authors: ['N. Gehlot', 'A. Vijayvargiya', 'A. Jena', 'R. Kumar'],
      venue: 'Scientific Reports, Nature Portfolio',
      doi: '10.1038/s41598-025-20076-9',
    },
    {
      _id: 'pub-embc-2025',
      category: 'Conference',
      year: 2025,
      title:
        'Exploring Familiarization Phases to Establish Baseline Sessions in Lower Limb Exoskeleton Therapy for Neurological Patients',
      authors: ['A. Vijayvargiya', 'R. Langan', 'D. Byrne', 'Reyes', 'Wickham', 'K. Moran'],
      venue: '47th IEEE EMBS International Conference (EMBC)',
    },
    {
      _id: 'pub-swdeemd-2024',
      category: 'Journal',
      year: 2024,
      title:
        'S-WD-EEMD: A Hybrid Framework for Imbalanced sEMG Signal Analysis in Diagnosis of Human Knee Abnormality',
      authors: ['A. Vijayvargiya', 'Sinha', 'N. Gehlot', 'A. Jena', 'R. Kumar'],
      venue: 'PLoS One',
      doi: '10.1371/journal.pone.0301263',
    },
    {
      _id: 'pub-supdqn-2024',
      category: 'Journal',
      year: 2024,
      title: 'supDQN: Supervised Rewarding Strategy Driven Deep Q-Network for sEMG Signal Decontamination',
      authors: ['A. Jena', 'N. Gehlot', 'R. Kumar', 'A. Vijayvargiya'],
      venue: 'IEEE Access',
      doi: '10.1109/ACCESS.2024.3405572',
    },
    {
      _id: 'pub-pcgnn-2023',
      category: 'Journal',
      year: 2023,
      title:
        'PC-GNN: Pearson Correlation-based Graph Neural Network for Recognition of Human Lower Limb Activity using sEMG Signal',
      authors: ['A. Vijayvargiya', 'R. Kumar', 'P. Sharma'],
      venue: 'IEEE Transactions on Human-Machine Systems, 53(6), 945–954',
      doi: '10.1109/THMS.2023.3319356',
    },
    {
      _id: 'pub-tim-2022',
      category: 'Journal',
      year: 2022,
      title:
        'Hardware Implementation & Explainable-AI for Lower-Limb Activity Recognition using Surface EMG Signal',
      authors: ['A. Vijayvargiya', 'R. Kumar'],
      venue: 'IEEE Transactions on Instrumentation and Measurement',
      doi: '10.1109/TIM.2022.3198443',
    },
    {
      _id: 'pub-jsen-2021',
      category: 'Journal',
      year: 2021,
      title: 'Hybrid WD-EEMD Framework for sEMG Signal Classification of Knee Abnormality',
      authors: ['A. Vijayvargiya', 'R. Kumar'],
      venue: 'IEEE Sensors Journal',
      doi: '10.1109/JSEN.2021.3095594',
    },
    {
      _id: 'pub-bspc-2021',
      category: 'Journal',
      year: 2021,
      title: 'Machine Learning-Based Abnormality Detection in Human Knee using Surface EMG',
      authors: ['A. Vijayvargiya', 'R. Kumar'],
      venue: 'Biomedical Signal Processing and Control',
      doi: '10.1016/j.bspc.2021.102406',
    },
  ],
  researchers: [
    {
      _id: 'res-ankit',
      slug: 'dr-ankit-vijayvargiya',
      name: 'Dr. Ankit Vijayvargiya',
      category: 'faculty',
      designation: 'Principal Investigator · Assistant Professor',
      affiliation: 'School of Technology, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      email: 'ankit_vijayvargiya@dau.ac.in',
      photoUrl: '/uploads/seed/pi.jpg',
      biography:
        'Dr. Ankit Vijayvargiya works on AI for health, with a focus on biomedical signal processing and human activity recognition. He earned his PhD at MNIT Jaipur, then held a postdoctoral fellowship in the NeuroInsight Marie Skłodowska-Curie Actions (MSCA) programme at Dublin City University, Ireland, studying data-driven robotic rehabilitation for people with incomplete spinal cord injury. He has also served as a Visiting Researcher at Khalifa University, UAE.',
      researchInterests: [
        'Biomedical Signal Processing',
        'Human Activity Recognition (HAR)',
        'ECG & Explainable Health AI',
        'Brain-Computer Interface (BCI)',
        'Neural Rehabilitation & Gait Analysis',
        'Wearable Sensor Technologies',
      ],
      links: {
        universityProfile: 'https://daiict.ac.in/faculty/ankit-vijayvargiya',
        googleScholar:
          'https://scholar.google.com/citations?hl=en&user=vd5bQocAAAAJ&view_op=list_works&sortby=pubdate',
      },
    },
    {
      _id: 'res-het',
      slug: 'het-monpara',
      name: 'Het Monpara',
      category: 'mtech',
      designation: 'M.Tech Student (Machine Learning)',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      researchInterests: ['Machine Learning', 'Deep Learning', 'Computer Vision', 'Biomedical AI'],
      links: {
        website: 'https://hetmonpara.in',
        github: 'https://github.com/Het2518',
      },
    },
    {
      _id: 'res-jay',
      slug: 'jay-senjaliya',
      name: 'Jay Senjaliya',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      researchInterests: [],
      links: {},
    },
    {
      _id: 'res-hirak',
      slug: 'hirak-shah',
      name: 'Hirak Shah',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      researchInterests: [],
      links: {},
    },
    {
      _id: 'res-kathan',
      slug: 'kathan-shah',
      name: 'Kathan Shah',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      researchInterests: [],
      links: {},
    },
  ],
  latestNews: [
    {
      _id: 'news-phd-2026',
      slug: 'phd-admissions-winter-2026-27',
      title: 'PhD Admissions Open for Winter 2026–27 in AI for Healthcare',
      type: 'announcement',
      summary:
        'Up to 2 PhD scholar positions available at SMILE Lab, DAU in biomedical signal AI, BCI, and EMG silent speech interfaces. Apply by 30 November 2026.',
      dateLabel: 'Nov 2026',
    },
    {
      _id: 'news-proj-2026',
      slug: 'mtech-btech-projects-open',
      title: 'Inviting M.Tech, B.Tech & Summer Research Intern Applications',
      type: 'announcement',
      summary:
        'Applications open via our dedicated Openings portal for semester projects and internships in HAR, ECG, BCI, and Tiny Object Detection.',
      dateLabel: '2026',
    },
    {
      _id: 'news-icvgip-2026',
      slug: 'icvgip-2026-ecg-paper-accepted',
      title: 'Paper Accepted at ICVGIP 2026 on Explainable ECG Waveform Reconstruction',
      type: 'achievement',
      summary:
        'Congratulations to Deep Manish Bhatt on paper acceptance at ICVGIP 2026: “From Pixels to Measurements: Explainable ECG Image Classification through Waveform Reconstruction.”',
      dateLabel: '2026',
    },
    {
      _id: 'news-ctai-2026',
      slug: 'ct-ai-curriculum-launch-vigyan-bhawan-2026',
      title: 'Launch of National Computational Thinking & AI Curriculum at Vigyan Bhawan',
      type: 'news',
      summary:
        'Participation in the launch of the Computational Thinking and Artificial Intelligence (CT & AI) curriculum for Classes III to VIII at Vigyan Bhawan, New Delhi.',
      dateLabel: 'Apr 2026',
      coverImageUrl: '/uploads/seed/g1.jpg',
    },
    {
      _id: 'news-eksonr-2026',
      slug: 'eksonr-disability-and-rehabilitation-2026',
      title: 'EksoNR Gait Rehabilitation Outcomes Study Published in Disability and Rehabilitation',
      type: 'news',
      summary:
        'Exploratory study comparing progressive vs. non-progressive neurological impairments in EksoNR robotic therapy published in Taylor & Francis.',
      dateLabel: '2026',
      coverImageUrl: '/uploads/seed/g3.jpg',
      externalUrl: 'https://doi.org/10.1080/09638288.2026.2635931',
    },
    {
      _id: 'news-embc-2025',
      slug: 'ieee-embc-2025-copenhagen',
      title: 'SMILE Lab Presents Exoskeleton Therapy Research at 47th IEEE EMBC 2025',
      type: 'news',
      summary:
        'Presented research on familiarization phases in lower-limb exoskeleton therapy and explored wearable EEG systems at IEEE EMBC 2025 in Copenhagen.',
      dateLabel: 'Jul 2025',
      coverImageUrl: '/uploads/seed/g4.jpg',
    },
    {
      _id: 'news-jay-2026',
      slug: 'jay-kumar-infosys-selection',
      title: 'Congratulations to Jay Kumar on Selection at Infosys',
      type: 'achievement',
      summary: 'Congratulations to Jay Kumar on his industry placement selection by Infosys.',
      dateLabel: '2026',
    },
    {
      _id: 'news-patent-2023',
      slug: 'indian-patent-granted-lower-limb-gnn-2023',
      title: 'Indian Patent Granted for Graph-Based Lower-Limb Activity Identification',
      type: 'achievement',
      summary:
        'Indian Patent App. 202311008991 granted for a graph-based machine learning approach to identifying human lower-limb activities.',
      dateLabel: '2023',
    },
  ],
  activities: [
    {
      _id: 'act-ctai-2026',
      title: 'Launch of Computational Thinking & AI Curriculum (Classes III–VIII)',
      type: 'symposium',
      description:
        'National launch ceremony at Vigyan Bhawan, New Delhi, contributing to school-level AI and computational thinking education.',
      location: 'Vigyan Bhawan, New Delhi',
      startDate: '2026-04-01',
      coverImageUrl: '/uploads/seed/g1.jpg',
    },
    {
      _id: 'act-embc-2025',
      title: '47th IEEE Engineering in Medicine & Biology Conference (EMBC 2025)',
      type: 'conference',
      description:
        'Presenting research on lower-limb exoskeleton therapy familiarization phases in Copenhagen, Denmark.',
      location: 'Copenhagen, Denmark',
      startDate: '2025-07-14',
      endDate: '2025-07-17',
      coverImageUrl: '/uploads/seed/g3.jpg',
    },
    {
      _id: 'act-collab-2025',
      title: 'International Biomedical Research Collaboration at IEEE EMBC 2025',
      type: 'conference',
      description:
        'Connecting with fellow biomedical engineering researchers and international collaborators during IEEE EMBC 2025.',
      location: 'Bella Center, Copenhagen',
      startDate: '2025-07-15',
      coverImageUrl: '/uploads/seed/g4.jpg',
    },
    {
      _id: 'act-eeg-2025',
      title: 'Wearable EEG & Brain-Computer Interface Hardware Exploration',
      type: 'workshop',
      description:
        'Hands-on testing of wireless multi-channel wearable EEG headsets in the exhibition hall.',
      location: 'IEEE EMBC Exhibition Hall, Copenhagen',
      startDate: '2025-07-16',
      coverImageUrl: '/uploads/seed/g5.jpg',
    },
    {
      _id: 'act-spj-2025',
      title: 'Science Partner Journals (SPJ) Academic Publishing Outreach',
      type: 'seminar',
      description:
        'At the Science Partner Journals (SPJ) booth exploring BMEF, Cyborg and Bionic Systems, and Intelligent Computing.',
      location: 'Copenhagen, Denmark',
      startDate: '2025-07-16',
      coverImageUrl: '/uploads/seed/g2.jpg',
    },
  ],
  stats: {
    totalPublications: 55,
    journalArticles: 20,
    conferencePapers: 27,
    patents: 4,
    activeProjects: 5,
    teamMembers: 5,
  },
};
