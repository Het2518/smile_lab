import fs from 'fs/promises';
import path from 'path';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { UPLOADS_ROOT } from '../config/env.js';
import { EventItem } from '../models/EventItem.js';
import { Facility } from '../models/Facility.js';
import { HomepageSection } from '../models/HomepageSection.js';
import { Media } from '../models/Media.js';
import { NavigationMenu } from '../models/NavigationMenu.js';
import { NewsItem } from '../models/NewsItem.js';
import { Project } from '../models/Project.js';
import { Publication } from '../models/Publication.js';
import { ResearchArea } from '../models/ResearchArea.js';
import { Researcher } from '../models/Researcher.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { slugify } from '../utils/sanitize.js';
import { ensureSuperAdmin } from './seedAdmin.js';

const VERIFIED_PUBLICATIONS = [
  {
    category: 'Journal',
    year: 2025,
    title:
      'Gait Rehabilitation Outcomes with EksoNR: An Exploratory Study Comparing Progressive vs. Non-Progressive Neurological Impairments',
    authors: ['A. Vijayvargiya', 'R. Langan', 'D. Byrne', 'R. Kumar', 'K. Moran'],
    venue: 'Disability and Rehabilitation, Taylor & Francis',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2024,
    title:
      'Hardware Implementation for Lower Limb Surface EMG Measurement and Analysis using Explainable-AI for Activity Recognition',
    authors: ['A. Vijayvargiya', 'B. Singh', 'R. Kumar', 'N. Dey'],
    venue: 'IEEE Transactions on Instrumentation and Measurement',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2024,
    title:
      'PC-GNN: Pearson Correlation-based Graph Neural Network for Recognition of Human Lower Limb Activity using sEMG Signal',
    authors: ['A. Vijayvargiya', 'R. Kumar', 'P. Sharma'],
    venue: 'IEEE Transactions on Human-Machine Systems',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2021,
    title: 'A hybrid WD-EEMD sEMG feature extraction technique for lower limb activity recognition',
    authors: ['A. Vijayvargiya', 'V. Gupta', 'R. Kumar', 'N. Dey', 'J. M. R. S. Tavares'],
    venue: 'IEEE Sensors Journal, 21(18), 20431–20439',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2024,
    title: 'L-SHADE Optimized Learning Framework for sEMG Hand Gesture Recognition',
    authors: ['N. Gehlot', 'A. Vijayvargiya', 'A. Jena', 'R. Kumar'],
    venue: 'Scientific Reports',
  },
  {
    category: 'Journal',
    year: 2024,
    title:
      'S-WD-EEMD: A Hybrid Framework for Imbalanced sEMG Signal Analysis in Diagnosis of Human Knee Abnormality',
    authors: ['A. Vijayvargiya', 'Sinha', 'N. Gehlot', 'A. Jena', 'R. Kumar'],
    venue: 'PLoS One',
  },
  {
    category: 'Journal',
    year: 2024,
    title: 'sXFS-HGR: sEMG-based XAI Fusion Framework for Feature Selection of Hand Gesture Recognition',
    authors: ['N. Gehlot', 'A. Jena', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Engineering Applications of Artificial Intelligence, Elsevier',
  },
  {
    category: 'Journal',
    year: 2024,
    title: 'supDQN: Supervised Rewarding Strategy Driven Deep Q-Network for sEMG Signal Decontamination',
    authors: ['A. Jena', 'N. Gehlot', 'R. Kumar', 'A. Vijayvargiya'],
    venue: 'IEEE Access',
  },
  {
    category: 'Journal',
    year: 2024,
    title:
      'BAYES-GAIT: A Bayesian Deep Neural Network for Continuous Gait Reference Trajectory Generation Using an Enhanced Loss Function',
    authors: ['B. Singh', 'A. Vijayvargiya', 'Patel', 'R. Kumar'],
    venue: 'IEEE Access',
  },
  {
    category: 'Journal',
    year: 2023,
    title: 'AI Empowered Forecasting for Wind Generator Planning Participation in Electricity Market',
    authors: ['Saini', 'Al-Sumaiti', 'A. Vijayvargiya', 'Al Hosaini', 'R. Kumar'],
    venue: 'IEEE Transactions on Emerging Topics in Computational Intelligence',
  },
  {
    category: 'Journal',
    year: 2022,
    title: 'Voting-based 1D CNN model for lower limb activity recognition using sEMG signal',
    authors: ['A. Vijayvargiya', 'Suthar', 'R. Kumar', 'N. Dey'],
    venue: 'Physical and Engineering Sciences in Medicine, Springer',
  },
  {
    category: 'Journal',
    year: 2021,
    title: 'Human knee abnormality detection from imbalanced sEMG data',
    authors: ['A. Vijayvargiya', 'C. Prakash', 'R. Kumar', 'S. Bansal', 'J. M. R. S. Tavares'],
    venue: 'Biomedical Signal Processing and Control, 66, 102406',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2022,
    title: 'sEMG-based Deep Learning Framework for the Automatic Detection of Knee Abnormality',
    authors: ['A. Vijayvargiya', 'B. Singh', 'Kumari', 'R. Kumar'],
    venue: 'Signal, Image and Video Processing, Springer',
  },
  {
    category: 'Journal',
    year: 2022,
    title:
      'Human Lower Limb Activity Recognition Techniques, Databases, Challenges and its Applications using sEMG Signal: An Overview',
    authors: ['A. Vijayvargiya', 'B. Singh', 'R. Kumar', 'J. M. R. S. Tavares'],
    venue: 'Biomedical Engineering Letters, 12(4), 343–358',
  },
  {
    category: 'Journal',
    year: 2022,
    title: 'Hybrid Deep Learning Approaches for sEMG Signal based Lower Limb Activity Recognition',
    authors: ['A. Vijayvargiya', 'B. Singh', 'R. Kumar', 'U. Desai', 'J. Hemanth'],
    venue: 'Mathematical Problems in Engineering, Hindawi',
  },
  {
    category: 'Journal',
    year: 2023,
    title: 'Data-driven Gait Model for Biped Robot over Continuous Changing Speeds and Inclines',
    authors: ['B. Singh', 'Patel', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Autonomous Robots, Springer',
  },
  {
    category: 'Journal',
    year: 2022,
    title: 'Kinematic Modeling for Biped Robot Gait Trajectory Using Machine Learning Techniques',
    authors: ['B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Journal of Bionic Engineering, Springer',
  },
  {
    category: 'Journal',
    year: 2023,
    title: 'Analyzing the Impact of Activation Functions on the Performance of Data-driven Gait Model',
    authors: ['B. Singh', 'Patel', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Results in Engineering, Elsevier, 101029',
  },
  {
    category: 'Journal',
    year: 2022,
    title: 'Universal Activation Function for Data-driven Gait Model',
    authors: ['B. Singh', 'Patel', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Int. Journal of Modelling, Identification and Control, Inderscience',
  },
  {
    category: 'Journal',
    year: 2021,
    title: 'Comparative Assessment of Computational Classifiers for Gait Activity Recognition using sEMG signal',
    authors: ['A. Vijayvargiya', 'Dhanka', 'V. Gupta', 'R. Kumar'],
    venue: 'Int. Journal of Biomedical Engineering and Technology, Inderscience',
  },
  {
    category: 'Conference',
    year: 2025,
    title:
      'Exploring Familiarization Phases to Establish Baseline Sessions in Lower Limb Exoskeleton Therapy for Neurological Patients',
    authors: ['A. Vijayvargiya', 'R. Langan', 'D. Byrne', 'Reyes', 'Wickham', 'K. Moran'],
    venue: '47th IEEE EMBS International Conference (EMBC)',
    isFeatured: true,
  },
  {
    category: 'Conference',
    year: 2024,
    title: 'AI-Powered Early Detection of Musculoskeletal Disorders in Garment Industry Operators',
    authors: ['A. Vijayvargiya', 'Paliwal', 'N. Gehlot', 'R. Kumar', 'K. Moran'],
    venue: 'Int. Conf. on Advancement in Smart, Secure and Intelligent Computing',
  },
  {
    category: 'Conference',
    year: 2024,
    title: 'XAI-Driven sEMG Feature Analysis for Hand Gestures',
    authors: ['N. Gehlot', 'Malik', 'A. Jena', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'ICPC2T',
  },
  {
    category: 'Conference',
    year: 2024,
    title: 'Efficient Contaminant Identification in sEMG Signals using Machine Learning',
    authors: ['A. Jena', 'Sharma', 'N. Gehlot', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'ICPC2T',
  },
  {
    category: 'Conference',
    year: 2023,
    title: 'AI-Enhanced Diagnosis: Pediatric Chest X-Ray Classification for Bronchiolitis and Pneumonia',
    authors: ['N. Gehlot', 'Soni', 'Kothari', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'ICIIP',
  },
  {
    category: 'Conference',
    year: 2023,
    title:
      'C-LVQ: A Hybrid of Convolutional Neural Network with Learning Vector Quantization for the Diagnosis of Covid-19 Disease',
    authors: ['N. Gehlot', 'A. Vijayvargiya', 'Garg', 'R. Kumar', 'U. Desai'],
    venue: 'IEEE INDICON',
  },
  {
    category: 'Conference',
    year: 2023,
    title: 'A LIME-Based Explainable Machine Learning Technique for the Risk Prediction of Chronic Kidney Disease',
    authors: ['A. Vijayvargiya', 'Raghav', 'Bhardwaj', 'N. Gehlot', 'R. Kumar'],
    venue: 'IEEE IC2E3',
  },
  {
    category: 'Conference',
    year: 2023,
    title: 'sEMG-Based Classification of Finger Movement with Machine Learning',
    authors: ['N. Gehlot', 'A. Jena', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE IC2E3',
  },
  {
    category: 'Conference',
    year: 2023,
    title: 'Optimization Scheme for Power Transmission in Wireless Sensor Network (Best Paper Award)',
    authors: ['Yadav', 'Sharma', 'Yadav', 'A. Vijayvargiya', 'Saxena', 'R. Kumar'],
    venue: 'PIECON',
  },
  {
    category: 'Conference',
    year: 2023,
    title: 'Design Development and Analysis of 3-DOF Robotic Arm',
    authors: ['Saini', 'N. Gehlot', 'A. Vijayvargiya', 'R. Kumar', 'U. Desai'],
    venue: 'ICIIP',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'sEMG Sensor-Based Human Lower Limb Activity Recognition Using Machine Learning Algorithms',
    authors: ['A. Vijayvargiya', 'Dubey', 'Kumari', 'R. Kumar', 'Suthar', 'Kumar'],
    venue: 'IEEE ICDSIS',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'Variational Inference Data-driven Gait Model for Biped Trajectory Generation',
    authors: ['B. Singh', 'Patel', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE IAS GlobConET',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'Deep Learning Framework for Inverse Kinematics Mapping for a 5-DoF Robotic Manipulator',
    authors: ['J. Vaishnavi', 'B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE PEDES',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'Mobile Robot Path Planning using Multi-objective Adaptive Ant Colony Optimization',
    authors: ['Agarwal', 'B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE PEDES',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'Attention Mechanism in Deep Learning for Wind Power Forecasting',
    authors: ['Bharti', 'Saini', 'R. Kumar', 'A. Vijayvargiya'],
    venue: 'IEEE PEDES',
  },
  {
    category: 'Conference',
    year: 2022,
    title: 'Data Driven Temperature Estimation of PMSM with Regression Models',
    authors: ['Sharma', 'A. Vijayvargiya', 'B. Singh', 'R. Kumar'],
    venue: 'ICPC2T',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Deep Learning Frameworks for COVID-19 Detection',
    authors: ['A. Vijayvargiya', 'Panchal', 'Parashar', 'Gautam', 'Sharma', 'R. Kumar'],
    venue: 'ICIRCA, Chennai',
  },
  {
    category: 'Conference',
    year: 2021,
    title:
      "Comparative Assessment among Different Convolutional Neural Network Architectures for Alzheimer's Disease Detection",
    authors: ['Sharma', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'UPCON, Dehradun',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Implementation of Machine Learning Algorithms for Human Activity Recognition',
    authors: ['A. Vijayvargiya', 'Kumari', 'V. Gupta', 'R. Kumar'],
    venue: 'IEEE ICPSC, 440–444',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Machine Learning based Risk Classification of Musculoskeletal Disorder among the Garment Industry Operators',
    authors: ['Arora', 'A. Vijayvargiya', 'R. Kumar', 'Tiwari'],
    venue: 'ICIRCA, Chennai',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'WD-EEMD based Voting Classifier for hand gestures classification using sEMG signals',
    authors: ['B. Singh', 'Verma', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'ICCCA',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Data Driven Kinematic Modeling of Human Gait for Synthesize Joint Trajectory',
    authors: ['B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'CENTCON, Bengaluru',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Inverse Kinematics Solution for 5-DoF Robotic Manipulator using Meta-heuristic Techniques',
    authors: ['J. Vaishnavi', 'B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'ICIERA, Delhi',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Design analysis of payload carrying quadcopter using finite element analysis',
    authors: ['Nandwana', 'Kashyap', 'Chechani', 'Saraswat', 'A. Vijayvargiya'],
    venue: 'IEEE STCR',
  },
  {
    category: 'Conference',
    year: 2021,
    title: 'Mapping Model for Genesis of Joint Trajectory using Human Gait Dataset',
    authors: ['B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE STCR',
  },
  {
    category: 'Conference',
    year: 2020,
    title: 'Comparative Analysis of Machine Learning Techniques for the Classification of Knee Abnormality',
    authors: ['A. Vijayvargiya', 'R. Kumar', 'N. Dey', 'J. M. R. S. Tavares'],
    venue: 'IEEE ICCCA, 1–6',
  },
  {
    category: 'Conference',
    year: 2020,
    title: 'Human Activity Recognition using Accelerometer and Gyroscope Data from Smartphones',
    authors: ['Khimraj', 'Shukla', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'IEEE ICONC3, 1–6',
  },
  {
    category: 'Chapter',
    year: 2023,
    title: 'A Survey of Weed Identification Using Convolutional Neural Networks',
    authors: ['Verma', 'Shekhawat', 'A. Vijayvargiya', 'Agarwal', 'Jailia'],
    venue:
      'Handbook of Research on Applications of AI, Digital Twin, and IoT for Sustainable Development, IGI Global',
  },
  {
    category: 'Chapter',
    year: 2020,
    title: 'Voltage Stability Enhancement Using SVC in PSCAD Software',
    authors: ['Shabir', 'Nawaz', 'A. Vijayvargiya'],
    venue: 'Innovations in Electrical and Electronic Engineering (ICEEE 2020), Springer',
  },
  {
    category: 'Chapter',
    year: 2019,
    title: 'Performance comparison analysis of different classifiers for early detection of knee osteoarthritis',
    authors: ['A. Vijayvargiya', 'B. Singh', 'Verma', 'R. Kumar', 'S. Bansal'],
    venue: 'Sensors for Health Monitoring, Academic Press',
  },
  {
    category: 'Chapter',
    year: 2022,
    title: 'Minimization of Joint Angle Jerk for Industrial Manipulator based on Prognostic Behaviour',
    authors: ['J. Vaishnavi', 'B. Singh', 'A. Vijayvargiya', 'R. Kumar'],
    venue: 'Intelligent Prognostics for Engineering Systems with ML Techniques, CRC Press',
  },
  {
    category: 'Patent',
    year: 2023,
    title: 'A Graph-based Machine Learning Approach for Identification of Human Lower Limb Activities',
    authors: ['A. Vijayvargiya', 'et al.'],
    venue: 'Indian Patent App. 202311008991',
    patentNumber: '202311008991',
    patentStatus: 'Granted',
  },
  {
    category: 'Patent',
    year: 2023,
    title: 'Automatic Solar Panel Cleaning Robot (Design Patent 378285-001)',
    authors: ['A. Vijayvargiya', 'et al.'],
    venue: 'Indian Design Patent 378285-001',
    patentNumber: '378285-001',
    patentStatus: 'Granted',
  },
  {
    category: 'Patent',
    year: 2023,
    title: 'Automatic Solar Panel Cleaning Robot (Design Patent App. 380426-001)',
    authors: ['A. Vijayvargiya', 'et al.'],
    venue: 'Indian Design Patent App. 380426-001',
    patentNumber: '380426-001',
    patentStatus: 'Submitted',
  },
  {
    category: 'Patent',
    year: 2023,
    title: 'A Smart Trashbin based on Automatic Recycling and Segregation of Household Waste (STARS-HW)',
    authors: ['A. Vijayvargiya', 'et al.'],
    venue: 'Indian Patent App. 202311012501',
    patentNumber: '202311012501',
    patentStatus: 'Published',
  },
];

async function seedMediaAssets(adminId) {
  const seedSpecs = [
    {
      filename: 'logo.png',
      mimeType: 'image/png',
      category: 'branding',
      altText: 'SMILE Lab — Signal and Medical Image Learning Lab Logo',
      caption: 'Official SMILE Lab Logo',
    },
    {
      filename: 'pi.jpg',
      mimeType: 'image/jpeg',
      category: 'profile',
      altText: 'Dr. Ankit Vijayvargiya, Principal Investigator, SMILE Lab',
      caption: 'Dr. Ankit Vijayvargiya',
    },
    {
      filename: 'g1.jpg',
      mimeType: 'image/jpeg',
      category: 'gallery',
      altText:
        'Launch of the Computational Thinking and AI curriculum for Classes III to VIII, Vigyan Bhawan, New Delhi, 1 April 2026',
      caption:
        'Launch of the Computational Thinking and AI curriculum for Classes III to VIII, Vigyan Bhawan, New Delhi, 1 April 2026',
    },
    {
      filename: 'g4.jpg',
      mimeType: 'image/jpeg',
      category: 'gallery',
      altText: 'With fellow researchers at IEEE EMBC 2025, Copenhagen, 14 to 17 July 2025',
      caption: 'With fellow researchers at IEEE EMBC 2025, Copenhagen, 14 to 17 July 2025',
    },
    {
      filename: 'g2.jpg',
      mimeType: 'image/jpeg',
      category: 'gallery',
      altText: 'At the Science Partner Journals (SPJ) booth during IEEE EMBC 2025',
      caption: 'At the Science Partner Journals (SPJ) booth',
    },
    {
      filename: 'g3.jpg',
      mimeType: 'image/jpeg',
      category: 'gallery',
      altText: 'Dr. Ankit Vijayvargiya at the 47th IEEE EMBC, Copenhagen, July 2025',
      caption: 'Dr. Vijayvargiya at the 47th IEEE EMBC, Copenhagen, July 2025',
    },
    {
      filename: 'g5.jpg',
      mimeType: 'image/jpeg',
      category: 'gallery',
      altText: 'Testing a wearable EEG headset in the IEEE EMBC exhibition hall',
      caption: 'Trying a wearable EEG headset in the exhibition hall',
    },
  ];

  const records = [];
  for (const spec of seedSpecs) {
    const absPath = path.join(UPLOADS_ROOT, 'seed', spec.filename);
    let size = 0;
    try {
      const stat = await fs.stat(absPath);
      size = stat.size;
    } catch {
      size = 0;
    }
    const url = `/uploads/seed/${spec.filename}`;
    const doc = await Media.findOneAndUpdate(
      { url },
      {
        filename: spec.filename,
        originalName: spec.filename,
        mimeType: spec.mimeType,
        size,
        kind: 'image',
        url,
        diskPath: `seed/${spec.filename}`,
        altText: spec.altText,
        caption: spec.caption,
        category: spec.category,
        isSeedAsset: true,
        uploadedBy: adminId,
      },
      { upsert: true, new: true },
    );
    records.push(doc);
  }
  return records;
}

export async function runSeed({ clean = false } = {}) {
  if (clean) {
    await Promise.all([
      WebsiteSettings.deleteMany({}),
      HomepageSection.deleteMany({}),
      NavigationMenu.deleteMany({}),
      Researcher.deleteMany({}),
      ResearchArea.deleteMany({}),
      Project.deleteMany({}),
      Publication.deleteMany({}),
      NewsItem.deleteMany({}),
      EventItem.deleteMany({}),
      Facility.deleteMany({}),
      Media.deleteMany({}),
    ]);
  }

  const admin = await ensureSuperAdmin();
  const mediaDocs = await seedMediaAssets(admin._id);
  const piMedia = mediaDocs.find((m) => m.filename === 'pi.jpg');

  // 1. Website Settings
  await WebsiteSettings.findOneAndUpdate(
    { key: 'global' },
    {
      key: 'global',
      labName: 'Signal and Medical Image Learning Lab',
      shortName: 'SMILE Lab',
      tagline: 'SMILe · Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      institution: 'Dhirubhai Ambani University (formerly DA-IICT)',
      location: 'Gandhinagar, Gujarat, India',
      logoUrl: '/uploads/seed/logo.png',
      faviconUrl: '/uploads/seed/logo.png',
      colors: {
        primaryNavy: '#0b2a5e',
        accentGreen: '#5bb02a',
        signalCyan: '#7fd8ff',
        accentBlue: '#1f6fd1',
        surfaceLight: '#f3f5fb',
        surfaceDark: '#06122e',
      },
      typography: {
        displayFont: 'Red Hat Display',
        bodyFont: 'Red Hat Text',
      },
      hero: {
        heading: 'Signal and Medical Image Learning Lab',
        subheading: 'SMILe · Dhirubhai Ambani University, Gandhinagar',
        description:
          'We build AI for healthcare: models that read muscle, heart and movement signals and medical images, so that diagnosis and rehabilitation are faster, fairer and easier to explain.',
        primaryCtaLabel: 'Join the lab',
        primaryCtaHref: '/contact#join',
        secondaryCtaLabel: 'Read our work',
        secondaryCtaHref: '/publications',
        monitorEnabled: true,
        heroImageUrl: '',
      },
      tickerItems: [
        'PhD admissions open in AI for Healthcare: up to 2 positions, apply by 30 November 2026',
        'Congratulations to Deep Manish Bhatt on his paper acceptance at ICVGIP 2026',
        'Congratulations to Jay Kumar on being selected by Infosys',
      ],
      openingBanner: {
        isActive: true,
        badge: 'Current opening',
        title: 'PhD Admissions Open: AI for Healthcare',
        subtitle:
          'Winter 2026–27 · PhD (Regular and Part-Time) · School of Technology, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        description:
          'The SMILe Lab invites applications from motivated researchers interested in AI for healthcare and interdisciplinary research.',
        researchAreas: [
          'AI and deep learning for biomedical signal processing',
          'Motor imagery and brain-computer interfaces (BCI)',
          'EMG-based speech recognition and silent speech interfaces',
        ],
        positions: 'Up to 2 PhD scholars',
        mentor: 'Dr. Ankit Vijayvargiya',
        stipend: '₹35,000/month for the first 2 years, ₹40,000/month for the next 3 years',
        deadlineText: '30 November 2026',
        deadlineIso: '2026-11-30T23:59:59+05:30',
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
        philosophy:
          'Healthcare AI must be transparent, sample-efficient, and built around human physiology. Rather than treating biomedical signals and clinical images as black-box tensors, we integrate physiological structure, signal decomposition, and explainability into every architecture.',
        approach:
          'Our research workflow spans end-to-end acquisition from wearable sensors and rehabilitation hardware, hybrid signal decontamination and feature representation, graph and Bayesian neural modeling, and explainable clinical decision support.',
        objectives: [
          'Develop explainable and noise-resilient deep learning pipelines for sEMG, ECG, and EEG signals.',
          'Advance data-driven gait modeling and baseline familiarization protocols for robotic exoskeleton rehabilitation.',
          'Build clinically interpretable medical imaging diagnostic tools for chest X-rays, MRI, and reconstructed waveform imaging.',
          'Enable silent speech interfaces, motor imagery BCIs, and assistive human-machine interaction systems.',
        ],
        collaborationNote:
          'We actively collaborate with clinical rehabilitation centers, academic hospitals, and international research institutions across India, Europe, and the Middle East.',
      },
      contact: {
        email: 'ankit_vijayvargiya@dau.ac.in',
        phone: '079-68261628',
        office: '#4205, Faculty Block 4, DAU, Gandhinagar',
        address:
          '#4205, Faculty Block 4, Dhirubhai Ambani University, near Indroda Circle, Gandhinagar, Gujarat 382007, India',
        mapQuery: 'Dhirubhai Ambani University, Gandhinagar, Gujarat 382007',
        mapEmbedUrl:
          'https://www.google.com/maps?q=Dhirubhai+Ambani+Institute+of+Information+and+Communication+Technology+Gandhinagar&output=embed',
        collaborationIntro:
          'We welcome motivated PhD, M.Tech, and B.Tech students as well as clinical and academic research collaborators.',
      },
      socialLinks: {
        googleScholar:
          'https://scholar.google.com/citations?hl=en&user=vd5bQocAAAAJ&view_op=list_works&sortby=pubdate',
        github: '',
        linkedin: '',
        universityProfile: 'https://daiict.ac.in/faculty/ankit-vijayvargiya',
      },
      footer: {
        copyrightText: '© 2026 Signal and Medical Image Learning Lab (SMILe), Dhirubhai Ambani University',
        subtitle: 'School of Technology · Gandhinagar, Gujarat, India',
      },
      seo: {
        defaultTitle: 'SMILE Lab — Signal and Medical Image Learning Lab, DAU Gandhinagar',
        defaultDescription:
          'Official research laboratory website for SMILE Lab at Dhirubhai Ambani University (formerly DA-IICT), led by Dr. Ankit Vijayvargiya. Research in biomedical signal processing, medical imaging, neural rehabilitation, and explainable health AI.',
        keywords: [
          'SMILE Lab',
          'DAU',
          'DA-IICT',
          'Dr. Ankit Vijayvargiya',
          'Biomedical Signal Processing',
          'sEMG',
          'Neural Rehabilitation',
          'Gait Analysis',
          'Explainable AI',
        ],
      },
    },
    { upsert: true, new: true },
  );

  // 2. Navigation Menus
  const existingNavCount = await NavigationMenu.countDocuments();
  if (existingNavCount === 0) {
    await NavigationMenu.insertMany([
      { label: 'Home', path: '/', location: 'header', order: 0, isVisible: true },
      { label: 'About', path: '/about', location: 'header', order: 1, isVisible: true },
      { label: 'Research', path: '/research', location: 'header', order: 2, isVisible: true },
      { label: 'People', path: '/people', location: 'header', order: 3, isVisible: true },
      { label: 'Projects', path: '/projects', location: 'header', order: 4, isVisible: true },
      { label: 'Publications', path: '/publications', location: 'header', order: 5, isVisible: true },
      { label: 'News & Events', path: '/news', location: 'header', order: 6, isVisible: true },
      { label: 'Facilities', path: '/facilities', location: 'header', order: 7, isVisible: true },
      { label: 'Contact', path: '/contact', location: 'header', order: 8, isVisible: true },
      { label: 'About Lab', path: '/about', location: 'footer', order: 0, isVisible: true },
      { label: 'Research Areas', path: '/research', location: 'footer', order: 1, isVisible: true },
      { label: 'Publications', path: '/publications', location: 'footer', order: 2, isVisible: true },
      { label: 'People', path: '/people', location: 'footer', order: 3, isVisible: true },
      { label: 'Contact & Openings', path: '/contact', location: 'footer', order: 4, isVisible: true },
    ]);
  }

  // 3. Homepage Sections
  const defaultSections = [
    {
      key: 'hero',
      sectionType: 'hero',
      title: 'Signal and Medical Image Learning Lab',
      subtitle: 'SMILe · Dhirubhai Ambani University, Gandhinagar',
      description:
        'Live clinical biosignal intelligence, medical imaging, and explainable health AI.',
      isEnabled: true,
      order: 0,
      backgroundStyle: 'navy',
    },
    {
      key: 'research_areas',
      sectionType: 'research_areas',
      title: 'Research Areas',
      subtitle: 'From raw physiological sensors to explainable clinical decision tools',
      description:
        'Interdisciplinary research spanning biomedical signal intelligence, medical imaging, neural rehabilitation, and wearable assistive systems.',
      isEnabled: true,
      order: 1,
      backgroundStyle: 'default',
      maxItems: 8,
      ctaLabel: 'Explore all research areas',
      ctaHref: '/research',
    },
    {
      key: 'faculty_spotlight',
      sectionType: 'faculty_spotlight',
      title: 'Principal Investigator',
      subtitle: 'Academic leadership at SMILE Lab, School of Technology, DAU',
      isEnabled: true,
      order: 2,
      backgroundStyle: 'alt',
      ctaLabel: 'View full faculty profile',
      ctaHref: '/people/dr-ankit-vijayvargiya',
    },
    {
      key: 'featured_projects',
      sectionType: 'featured_projects',
      title: 'Featured Research Projects',
      subtitle: 'Translational engineering across sEMG hardware, exoskeleton gait therapy, and explainable diagnostics',
      isEnabled: true,
      order: 3,
      backgroundStyle: 'default',
      maxItems: 4,
      ctaLabel: 'View all projects',
      ctaHref: '/projects',
    },
    {
      key: 'featured_publications',
      sectionType: 'featured_publications',
      title: 'Selected Publications',
      subtitle: 'Peer-reviewed articles across IEEE Transactions, Springer, Elsevier, and international conferences',
      isEnabled: true,
      order: 4,
      backgroundStyle: 'alt',
      maxItems: 6,
      ctaLabel: 'Browse full repository',
      ctaHref: '/publications',
    },
    {
      key: 'team_preview',
      sectionType: 'team_preview',
      title: 'Research Team',
      subtitle: 'M.Tech researchers and faculty working together at DAU Gandhinagar',
      isEnabled: true,
      order: 5,
      backgroundStyle: 'default',
      maxItems: 6,
      ctaLabel: 'Meet the full team',
      ctaHref: '/people',
    },
    {
      key: 'highlights_gallery',
      sectionType: 'highlights_gallery',
      title: 'Lab Highlights',
      subtitle: 'International conferences, national policy launches, and research milestones',
      isEnabled: true,
      order: 6,
      backgroundStyle: 'alt',
      maxItems: 6,
    },
    {
      key: 'news_and_patents',
      sectionType: 'news_and_patents',
      title: 'News & Patents',
      subtitle: 'Latest announcements, awards, and intellectual property',
      isEnabled: true,
      order: 7,
      backgroundStyle: 'default',
      maxItems: 6,
      ctaLabel: 'All news & events',
      ctaHref: '/news',
    },
    {
      key: 'openings_cta',
      sectionType: 'openings_cta',
      title: 'Join SMILE Lab',
      subtitle: 'PhD, M.Tech, B.Tech thesis projects, and research collaborations',
      isEnabled: true,
      order: 8,
      backgroundStyle: 'navy',
      ctaLabel: 'Contact & apply',
      ctaHref: '/contact',
    },
  ];

  for (const sec of defaultSections) {
    await HomepageSection.findOneAndUpdate({ key: sec.key }, sec, { upsert: true, new: true });
  }

  // 4. Researchers (Verified PI + M.Tech students with no fabricated info)
  const piDoc = await Researcher.findOneAndUpdate(
    { slug: 'dr-ankit-vijayvargiya' },
    {
      slug: 'dr-ankit-vijayvargiya',
      name: 'Dr. Ankit Vijayvargiya',
      category: 'faculty',
      designation: 'Principal Investigator · Assistant Professor',
      affiliation: 'School of Technology, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      email: 'ankit_vijayvargiya@dau.ac.in',
      phone: '079-68261628',
      office: '#4205, Faculty Block 4, DAU, Gandhinagar',
      photoUrl: '/uploads/seed/pi.jpg',
      photoMediaId: piMedia?._id,
      shortBio:
        'Assistant Professor at DAU Gandhinagar working on AI for healthcare, biomedical signal processing, neural rehabilitation, gait analysis, and wearable sensor technologies.',
      biography:
        'Dr. Ankit Vijayvargiya works on AI for health, with a focus on biomedical signal processing and human activity recognition. He earned his PhD at Malaviya National Institute of Technology (MNIT) Jaipur, then held a postdoctoral fellowship in the NeuroInsight Marie Skłodowska-Curie Actions (MSCA) programme at Dublin City University, Ireland, studying data-driven robotic rehabilitation for people with incomplete spinal cord injury. He has also served as a Visiting Researcher at Khalifa University, UAE.\n\nHe has authored more than 50 peer-reviewed publications, holds Indian patents, serves as a reviewer for international scientific journals, and is a Senior Member of IEEE and an Associate Member of the Institution of Engineers (India).',
      education: [
        {
          degree: 'Postdoctoral Fellowship (NeuroInsight MSCA)',
          institution: 'Dublin City University (DCU), Ireland',
          details: 'Data-driven robotic exoskeleton rehabilitation for incomplete spinal cord injury',
        },
        {
          degree: 'Ph.D. in Biomedical Signal Processing / AI in Healthcare',
          institution: 'Malaviya National Institute of Technology (MNIT), Jaipur, India',
        },
        {
          degree: 'M.Tech in Instrumentation',
          institution: 'Devi Ahilya University, Indore, India',
          year: '2014',
        },
        {
          degree: 'B.Tech (Honors) in Electrical Engineering',
          institution: 'Swami Keshvanand Institute of Technology, Management & Gramothan (SKIT), Jaipur',
          year: '2010',
        },
      ],
      researchInterests: [
        'Biomedical Signal Processing',
        'Machine Learning & Deep Learning',
        'Neural Rehabilitation',
        'Gait Analysis',
        'Human Activity Recognition',
        'Wearable Sensor Technologies',
        'Assistive Healthcare Technologies',
        'Human-Machine Interaction',
      ],
      technicalInterests: ['sEMG', 'ECG', 'EEG', 'Explainable AI (XAI)', 'Graph Neural Networks', 'Exoskeleton Robotics'],
      currentResearchWork:
        'Leading the Signal and Medical Image Learning Lab (SMILe Lab) at Dhirubhai Ambani University on explainable biosignal models, robotic gait rehabilitation, and clinical image reconstruction.',
      teaching: ['Introduction to Programming', 'Object Oriented Programming'],
      achievements: [
        'Marie Skłodowska-Curie Actions (MSCA) NeuroInsight Postdoctoral Fellow, Dublin City University, Ireland',
        'Visiting Researcher, Khalifa University, UAE',
        'Best Paper Award, PIECON 2023',
        'Senior Member, IEEE & Associate Member, Institution of Engineers (India)',
        '50+ peer-reviewed journal and conference publications and multiple Indian patents',
      ],
      links: {
        googleScholar:
          'https://scholar.google.com/citations?hl=en&user=vd5bQocAAAAJ&view_op=list_works&sortby=pubdate',
        universityProfile: 'https://daiict.ac.in/faculty/ankit-vijayvargiya',
      },
      displayOrder: 1,
      isVisible: true,
      isProfileIncomplete: false,
    },
    { upsert: true, new: true },
  );

  const mtechStudents = [
    {
      slug: 'het-monpara',
      name: 'Het Monpara',
      category: 'mtech',
      designation: 'M.Tech Research Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio:
        'M.Tech student in Machine Learning at DA-IICT / DAU, Gandhinagar focusing on Deep Learning, Computer Vision, NLP, and Full-Stack AI systems.',
      biography:
        'Het Monpara is pursuing an M.Tech in Machine Learning at Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar, and is a research student at SMILE Lab. His technical background spans deep learning, computer vision, natural language processing, and full-stack software engineering. Detailed SMILE Lab thesis work and publications can be updated through the Admin CMS.',
      education: [
        {
          degree: 'M.Tech in Machine Learning (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: ['Machine Learning', 'Deep Learning', 'Computer Vision', 'Biomedical AI'],
      technicalInterests: ['PyTorch', 'Computer Vision', 'NLP', 'Full-Stack Engineering'],
      currentResearchWork: 'Editable placeholder — M.Tech thesis topic at SMILE Lab can be updated via Admin CMS.',
      links: {
        github: 'https://github.com/Het2518',
        website: 'https://hetmonpara.in/',
      },
      batchOrCohort: 'M.Tech Research Team',
      displayOrder: 2,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'jay-senjaliya',
      name: 'Jay Senjaliya',
      category: 'mtech',
      designation: 'M.Tech Research Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar. Profile details editable via Admin CMS.',
      biography:
        'Jay Senjaliya is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar. Academic background, current research work, publications, and external profile links can be added directly by the lab administrator through the CMS.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      currentResearchWork: 'Editable placeholder — update current research work in Admin CMS.',
      links: {},
      batchOrCohort: 'M.Tech Research Team',
      displayOrder: 3,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'hirak-shah',
      name: 'Hirak Shah',
      category: 'mtech',
      designation: 'M.Tech Research Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar. Profile details editable via Admin CMS.',
      biography:
        'Hirak Shah is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar. Academic background, current research work, publications, and external profile links can be added directly by the lab administrator through the CMS.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      currentResearchWork: 'Editable placeholder — update current research work in Admin CMS.',
      links: {},
      batchOrCohort: 'M.Tech Research Team',
      displayOrder: 4,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'kathan-shah',
      name: 'Kathan Shah',
      category: 'mtech',
      designation: 'M.Tech Research Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar. Profile details editable via Admin CMS.',
      biography:
        'Kathan Shah is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar. Academic background, current research work, publications, and external profile links can be added directly by the lab administrator through the CMS.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      currentResearchWork: 'Editable placeholder — update current research work in Admin CMS.',
      links: {},
      batchOrCohort: 'M.Tech Research Team',
      displayOrder: 5,
      isVisible: true,
      isProfileIncomplete: true,
    },
  ];

  for (const st of mtechStudents) {
    await Researcher.findOneAndUpdate({ slug: st.slug }, st, { upsert: true, new: true });
  }

  // 5. Research Areas (8 verified themes)
  const areaData = [
    {
      slug: 'biomedical-signal-processing',
      title: 'Biomedical Signal Processing',
      shortTitle: 'Biosignal Processing',
      summary:
        'Signal decomposition, denoising, and multi-channel feature extraction for surface EMG, ECG, and EEG recordings.',
      introduction:
        'Physiological signals recorded at the skin surface carry rich neuromuscular and cardiac information but are vulnerable to motion artifacts, powerline interference, and sensor cross-talk.',
      motivation:
        'Reliable decontamination and interpretable feature representation are foundational before machine learning models can generalize across subjects and clinical hardware.',
      objectives: [
        'Design hybrid Wavelet Decomposition and Ensemble Empirical Mode Decomposition (WD-EEMD) pipelines.',
        'Develop reinforcement-learning-driven decontamination frameworks (supDQN) for sEMG signals.',
        'Reconstruct diagnostic waveforms from legacy ECG images for explainable clinical review.',
      ],
      methodologies: [
        'WD-EEMD & S-WD-EEMD hybrid time-frequency decomposition',
        'Supervised Deep Q-Network (supDQN) signal decontamination',
        'Hardware-level sEMG acquisition and real-time filtering',
      ],
      keywords: ['sEMG', 'ECG', 'EEG', 'WD-EEMD', 'Signal Denoising'],
      iconKey: 'activity',
      displayOrder: 1,
      researcherIds: [piDoc._id],
      isFeatured: true,
    },
    {
      slug: 'machine-learning-deep-learning',
      title: 'Machine Learning and Deep Learning',
      shortTitle: 'ML & Explainable AI',
      summary:
        'Graph neural networks, Bayesian neural models, evolutionary optimization, and LIME/XAI frameworks for clinical intelligence.',
      introduction:
        'Modern healthcare AI requires architectures that capture inter-channel correlation, handle class imbalance, and explain predictions to clinicians.',
      motivation:
        'Black-box predictions face adoption barriers in medicine; explainable and uncertainty-aware models build clinician trust.',
      objectives: [
        'Construct Pearson Correlation-based Graph Neural Networks (PC-GNN) across multi-muscle sEMG channels.',
        'Apply LIME and feature-selection fusion frameworks (sXFS-HGR) to expose physiological reasoning.',
        'Combine CNNs with Learning Vector Quantization and Bayesian inference for medical diagnostics.',
      ],
      methodologies: [
        'Graph Neural Networks (PC-GNN)',
        'Explainable AI (LIME, SHAP, XAI fusion)',
        '1D-CNN voting ensembles & Bayesian deep neural networks',
      ],
      keywords: ['XAI', 'PC-GNN', '1D CNN', 'LIME', 'Bayesian DL'],
      iconKey: 'brain',
      displayOrder: 2,
      researcherIds: [piDoc._id],
      isFeatured: true,
    },
    {
      slug: 'human-activity-recognition',
      title: 'Human Activity Recognition',
      shortTitle: 'Activity Recognition',
      summary:
        'Lower-limb locomotion, hand gesture, and fine finger movement classification using sEMG and inertial sensors.',
      introduction:
        'Automated recognition of human locomotion and upper-limb gestures powers prosthetics, ergonomic monitoring, and rehabilitation tracking.',
      motivation:
        'Accurate recognition across variable speeds, inclines, and subjects remains challenging due to non-stationary muscle activation patterns.',
      objectives: [
        'Classify sitting, standing, walking, stair ascent/descent, and ramp locomotion from lower-limb sEMG.',
        'Optimize hand gesture and finger-movement recognition using L-SHADE and XAI feature selection.',
        'Detect early musculoskeletal disorder risks in industrial operators.',
      ],
      methodologies: [
        'Multi-channel sEMG + IMU fusion',
        'Meta-heuristic hyperparameter optimization (L-SHADE)',
        'Voting-based 1D CNN & graph classifiers',
      ],
      keywords: ['HAR', 'Hand Gestures', 'Lower Limb', 'sEMG'],
      iconKey: 'footprints',
      displayOrder: 3,
      researcherIds: [piDoc._id],
      isFeatured: true,
    },
    {
      slug: 'wearable-sensor-technologies',
      title: 'Wearable Sensor Technologies',
      shortTitle: 'Wearable Sensors',
      summary:
        'Embedded sEMG hardware design, smartphone accelerometer/gyroscope sensing, and wearable EEG integration.',
      introduction:
        'Moving healthcare AI from controlled laboratories to everyday settings depends on compact, low-noise wearable sensor instrumentation.',
      motivation:
        'Custom hardware co-designed with lightweight AI enables real-time edge inference on wearable and clinical devices.',
      objectives: [
        'Build custom hardware instrumentation for lower-limb sEMG measurement with embedded XAI.',
        'Evaluate smartphone inertial sensors and wearable EEG headsets in realistic acquisition environments.',
      ],
      methodologies: [
        'Custom analog front-end & sEMG acquisition hardware',
        'Accelerometer and gyroscope sensor fusion',
        'Edge-compatible feature extraction',
      ],
      keywords: ['Wearables', 'Hardware sEMG', 'IMU', 'Edge AI'],
      iconKey: 'cpu',
      displayOrder: 4,
      researcherIds: [piDoc._id],
      isFeatured: true,
    },
    {
      slug: 'neural-rehabilitation',
      title: 'Neural Rehabilitation',
      shortTitle: 'Neural Rehab',
      summary:
        'Data-driven robotic exoskeleton therapy (EksoNR) and motor-imagery brain-computer interfaces for neurological recovery.',
      introduction:
        'Patients recovering from stroke or incomplete spinal cord injury benefit from personalized, adaptive neuro-rehabilitation protocols.',
      motivation:
        'Quantifying familiarization phases and progression trajectories helps therapists tailor robotic assistance to individual patients.',
      objectives: [
        'Analyze EksoNR exoskeleton gait rehabilitation outcomes in progressive vs. non-progressive neurological impairments.',
        'Establish data-driven baseline familiarization criteria for robotic therapy sessions.',
        'Advance motor imagery and BCI pipelines for neuro-motor recovery.',
      ],
      methodologies: [
        'Longitudinal clinical exoskeleton telemetry analysis',
        'sEMG & kinematic assessment in neuro-rehabilitation',
        'Motor imagery EEG classification',
      ],
      keywords: ['EksoNR', 'BCI', 'Motor Imagery', 'Spinal Cord Injury'],
      iconKey: 'heart-pulse',
      displayOrder: 5,
      researcherIds: [piDoc._id],
      isFeatured: false,
    },
    {
      slug: 'gait-analysis',
      title: 'Gait Analysis',
      shortTitle: 'Gait Analysis',
      summary:
        'Imbalanced sEMG knee abnormality diagnosis, continuous joint trajectory synthesis, and biped locomotion modeling.',
      introduction:
        'Human gait reflects the coordinated interplay of musculoskeletal and neural systems, revealing subtle biomechanical abnormalities early.',
      motivation:
        'Automated detection of knee pathology and synthesis of natural joint trajectories supports both clinical screening and humanoid robotics.',
      objectives: [
        'Detect human knee abnormalities from imbalanced sEMG datasets using S-WD-EEMD and deep learning.',
        'Synthesize continuous gait reference trajectories across varying speeds and inclines using BAYES-GAIT.',
      ],
      methodologies: [
        'Bayesian Deep Neural Networks (BAYES-GAIT)',
        'Variational inference for trajectory generation',
        'Class-imbalance-aware sEMG classification',
      ],
      keywords: ['Gait', 'Knee Abnormality', 'Trajectory Generation', 'Biomechanics'],
      iconKey: 'scan-line',
      displayOrder: 6,
      researcherIds: [piDoc._id],
      isFeatured: false,
    },
    {
      slug: 'assistive-healthcare-technologies',
      title: 'Assistive Healthcare Technologies',
      shortTitle: 'Assistive Health AI',
      summary:
        'Pediatric chest X-ray screening, explainable chronic kidney risk prediction, and clinical decision support tools.',
      introduction:
        'Accessible diagnostic screening tools empower clinicians in resource-constrained settings with rapid, interpretable second opinions.',
      motivation:
        'Medical imaging and tabular clinical risk models must balance diagnostic sensitivity with transparent clinical explanations.',
      objectives: [
        'Classify pediatric chest X-rays for bronchiolitis and pneumonia.',
        'Develop LIME-based explainable risk prediction models for chronic kidney disease.',
        'Investigate CNN architectures for COVID-19 and Alzheimer’s disease screening.',
      ],
      methodologies: [
        'Convolutional Neural Networks & C-LVQ hybrids',
        'Explainable tabular & imaging risk scoring',
        'Automated ECG waveform reconstruction from clinical scans',
      ],
      keywords: ['Chest X-ray', 'MRI', 'Clinical Decision Support', 'Diagnotics'],
      iconKey: 'shield-check',
      displayOrder: 7,
      researcherIds: [piDoc._id],
      isFeatured: false,
    },
    {
      slug: 'human-machine-interaction',
      title: 'Human-Machine Interaction',
      shortTitle: 'Human-Machine Interaction',
      summary:
        'EMG-based silent speech interfaces, robotic manipulator inverse kinematics, and assistive human-robot control.',
      introduction:
        'Intuitive bio-signal and kinematic interfaces bridge human intent and robotic actuators for assistive and industrial systems.',
      motivation:
        'Translating subtle neuromuscular activity into smooth, low-jerk robotic motion improves safety and user comfort.',
      objectives: [
        'Explore EMG-based speech recognition and silent speech interfaces.',
        'Solve inverse kinematics and jerk minimization for multi-DOF robotic manipulators.',
      ],
      methodologies: [
        'Surface EMG intent decoding',
        'Deep learning & meta-heuristic inverse kinematics',
        'Human-robot co-adaptation',
      ],
      keywords: ['Silent Speech', 'HMI', 'Robotic Control', 'Prosthetics'],
      iconKey: 'bot',
      displayOrder: 8,
      researcherIds: [piDoc._id],
      isFeatured: false,
    },
  ];

  const areaDocs = [];
  for (const area of areaData) {
    const doc = await ResearchArea.findOneAndUpdate({ slug: area.slug }, area, {
      upsert: true,
      new: true,
    });
    areaDocs.push(doc);
  }

  const areaBySlug = Object.fromEntries(areaDocs.map((a) => [a.slug, a._id]));

  // 6. Publications (all 55 verified entries)
  const pubDocs = [];
  for (const p of VERIFIED_PUBLICATIONS) {
    const slug = slugify(`${p.year || 'pub'}-${p.title}`).slice(0, 110);
    const matchedAreas = [];
    const lowerTitle = p.title.toLowerCase();
    if (lowerTitle.includes('semg') || lowerTitle.includes('ecg')) {
      matchedAreas.push(areaBySlug['biomedical-signal-processing']);
    }
    if (
      lowerTitle.includes('explainable') ||
      lowerTitle.includes('xai') ||
      lowerTitle.includes('lime') ||
      lowerTitle.includes('gnn') ||
      lowerTitle.includes('bayesian')
    ) {
      matchedAreas.push(areaBySlug['machine-learning-deep-learning']);
    }
    if (lowerTitle.includes('activity recognition') || lowerTitle.includes('gesture') || lowerTitle.includes('finger')) {
      matchedAreas.push(areaBySlug['human-activity-recognition']);
    }
    if (lowerTitle.includes('hardware') || lowerTitle.includes('sensor') || lowerTitle.includes('smartphone')) {
      matchedAreas.push(areaBySlug['wearable-sensor-technologies']);
    }
    if (lowerTitle.includes('eksonr') || lowerTitle.includes('exoskeleton') || lowerTitle.includes('neurological')) {
      matchedAreas.push(areaBySlug['neural-rehabilitation']);
    }
    if (lowerTitle.includes('gait') || lowerTitle.includes('knee') || lowerTitle.includes('biped')) {
      matchedAreas.push(areaBySlug['gait-analysis']);
    }
    if (
      lowerTitle.includes('x-ray') ||
      lowerTitle.includes('covid') ||
      lowerTitle.includes('kidney') ||
      lowerTitle.includes('alzheimer')
    ) {
      matchedAreas.push(areaBySlug['assistive-healthcare-technologies']);
    }
    if (lowerTitle.includes('robot') || lowerTitle.includes('manipulator')) {
      matchedAreas.push(areaBySlug['human-machine-interaction']);
    }

    const doc = await Publication.findOneAndUpdate(
      { slug },
      {
        ...p,
        slug,
        highlightAuthor: 'A. Vijayvargiya',
        researchAreaIds: [...new Set(matchedAreas.filter(Boolean))],
        researcherIds: [piDoc._id],
        isPublished: true,
      },
      { upsert: true, new: true },
    );
    pubDocs.push(doc);
  }

  // 7. Projects (grounded strictly in verified SMILE Lab / PI research)
  const projectsData = [
    {
      slug: 'eksonr-robotic-gait-rehabilitation',
      title: 'Data-Driven Gait Rehabilitation & Baseline Assessment with Robotic Exoskeletons (EksoNR)',
      status: 'completed',
      overview:
        'Exploratory clinical and machine-learning investigation of EksoNR lower-limb exoskeleton therapy outcomes and familiarization phases across neurological impairments.',
      problemStatement:
        'Establishing reliable baseline sessions during robotic exoskeleton therapy is confounded by patient familiarization effects and differences between progressive and non-progressive neurological conditions.',
      objectives: [
        'Compare EksoNR rehabilitation outcomes across progressive vs. non-progressive neurological cohorts.',
        'Quantify early familiarization phases to define trustworthy baseline gait assessments.',
      ],
      methodology:
        'Longitudinal kinematic and session telemetry modeling developed during Dr. Vijayvargiya’s NeuroInsight Marie Skłodowska-Curie fellowship at Dublin City University.',
      technologies: ['EksoNR Telemetry', 'Gait Kinematics', 'Statistical Modeling', 'Python'],
      outcomes: [
        'Published in Disability and Rehabilitation (Taylor & Francis).',
        'Presented at the 47th IEEE EMBS International Conference (EMBC 2025), Copenhagen.',
      ],
      researchAreaIds: [areaBySlug['neural-rehabilitation'], areaBySlug['gait-analysis']],
      teamIds: [piDoc._id],
      publicationIds: pubDocs
        .filter((d) => d.title.includes('EksoNR') || d.title.includes('Familiarization'))
        .map((d) => d._id),
      coverImageUrl: '/uploads/seed/g3.jpg',
      isFeatured: true,
      isPublished: true,
      displayOrder: 1,
    },
    {
      slug: 'hardware-xai-semg-lower-limb',
      title: 'Hardware Implementation & Explainable-AI for Lower-Limb sEMG Activity Recognition',
      status: 'ongoing',
      overview:
        'End-to-end custom sEMG acquisition hardware paired with Pearson Correlation Graph Neural Networks (PC-GNN) and Explainable AI for lower-limb activity and knee abnormality analysis.',
      problemStatement:
        'Clinical adoption of wearable sEMG systems requires both low-noise acquisition hardware and transparent explanations of how individual muscle channels drive activity or abnormality predictions.',
      objectives: [
        'Implement custom hardware measurement for multi-channel lower-limb sEMG signals.',
        'Model inter-muscle dependencies via Pearson Correlation Graph Neural Networks (PC-GNN).',
        'Integrate LIME/XAI attribution and supDQN signal decontamination.',
      ],
      methodology:
        'Co-design of analog/digital sEMG instrumentation with hybrid WD-EEMD decomposition, reinforcement-learning decontamination, and graph neural architectures.',
      technologies: ['sEMG Hardware', 'PyTorch', 'Graph Neural Networks', 'XAI / LIME', 'WD-EEMD'],
      outcomes: [
        'Published in IEEE Transactions on Instrumentation and Measurement and IEEE Transactions on Human-Machine Systems.',
        'Indian Patent App. 202311008991 granted for graph-based lower-limb activity identification.',
      ],
      researchAreaIds: [
        areaBySlug['biomedical-signal-processing'],
        areaBySlug['wearable-sensor-technologies'],
        areaBySlug['human-activity-recognition'],
      ],
      teamIds: [piDoc._id],
      publicationIds: pubDocs
        .filter((d) => d.title.includes('Hardware Implementation') || d.title.includes('PC-GNN'))
        .map((d) => d._id),
      isFeatured: true,
      isPublished: true,
      displayOrder: 2,
    },
    {
      slug: 'explainable-ecg-waveform-reconstruction',
      title: 'Explainable ECG Image Classification via Waveform Reconstruction',
      status: 'ongoing',
      overview:
        'Translating scanned or photographed paper ECGs into reconstructed 1D clinical waveform measurements for transparent and verifiable cardiac abnormality classification.',
      problemStatement:
        'In many clinical settings, ECG records remain stored as images or printouts where black-box image classifiers fail to expose physiological intervals and morphological measurements.',
      objectives: [
        'Reconstruct calibrated 1D ECG leads from clinical image scans.',
        'Provide clinicians with waveform-level explanations alongside automated classification.',
      ],
      methodology:
        'Computer vision lead extraction combined with signal reconstruction and explainable cardiac classification.',
      technologies: ['Computer Vision', 'Signal Reconstruction', 'Explainable AI', 'Deep Learning'],
      outcomes: ['Paper accepted at ICVGIP 2026.'],
      researchAreaIds: [
        areaBySlug['biomedical-signal-processing'],
        areaBySlug['machine-learning-deep-learning'],
        areaBySlug['assistive-healthcare-technologies'],
      ],
      teamIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
      displayOrder: 3,
    },
    {
      slug: 'pediatric-medical-imaging-and-bci',
      title: 'AI-Enhanced Pediatric Chest X-Ray & Silent Speech / BCI Exploration',
      status: 'ongoing',
      overview:
        'Active SMILE Lab research investigating pediatric chest X-ray diagnosis, motor imagery brain-computer interfaces (BCI), and EMG-based silent speech recognition.',
      problemStatement:
        'Expanding accessible healthcare AI across diagnostic radiography and non-invasive neuromuscular communication interfaces.',
      objectives: [
        'Improve pediatric bronchiolitis and pneumonia classification accuracy on chest radiographs.',
        'Develop motor imagery EEG and silent-speech sEMG decoding pipelines.',
      ],
      methodology: 'CNN-LVQ hybrid classifiers, spectral EEG representation, and multi-channel facial/neck sEMG modeling.',
      technologies: ['CNN', 'BCI / EEG', 'Silent Speech sEMG', 'Medical Imaging'],
      outcomes: [
        'Pediatric Chest X-Ray classification published at ICIIP.',
        'Open PhD track for Winter 2026–27 in BCI and EMG-based silent speech interfaces.',
      ],
      researchAreaIds: [
        areaBySlug['assistive-healthcare-technologies'],
        areaBySlug['human-machine-interaction'],
        areaBySlug['neural-rehabilitation'],
      ],
      teamIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
      displayOrder: 4,
    },
  ];

  for (const proj of projectsData) {
    await Project.findOneAndUpdate({ slug: proj.slug }, proj, { upsert: true, new: true });
  }

  // 8. News Items (verified from demo)
  const newsData = [
    {
      slug: 'phd-admissions-winter-2026-27',
      title: 'PhD Admissions Open for Winter 2026–27 in AI for Healthcare',
      type: 'announcement',
      summary:
        'Up to 2 PhD positions available at SMILe Lab, Dhirubhai Ambani University in biomedical signal AI, BCI, and EMG silent speech interfaces. Apply by 30 November 2026.',
      content:
        'The Signal and Medical Image Learning (SMILe) Lab at the School of Technology, Dhirubhai Ambani University (formerly DA-IICT), invites applications for Regular and Part-Time PhD scholars for Winter 2026–27. Fellowship support: ₹35,000/month for the first 2 years and ₹40,000/month for the next 3 years.',
      dateLabel: '2026',
      publishedAt: new Date('2026-10-15'),
      status: 'published',
      isFeatured: true,
      tags: ['PhD Admissions', 'AI for Healthcare'],
    },
    {
      slug: 'icvgip-2026-ecg-paper-accepted',
      title: 'Paper Accepted at ICVGIP 2026 on Explainable ECG Image Classification',
      type: 'achievement',
      summary:
        'Congratulations to Deep Manish Bhatt on paper acceptance at ICVGIP 2026: “From Pixels to Measurements: Explainable ECG Image Classification through Waveform Reconstruction.”',
      content:
        'SMILe Lab work on bridging scanned ECG images and physiological waveform measurements has been accepted at ICVGIP 2026.',
      dateLabel: '2026',
      publishedAt: new Date('2026-09-10'),
      status: 'published',
      isFeatured: true,
      tags: ['ICVGIP 2026', 'ECG', 'Explainable AI'],
    },
    {
      slug: 'ct-ai-curriculum-launch-vigyan-bhawan-2026',
      title: 'Launch of Computational Thinking & AI Curriculum at Vigyan Bhawan, New Delhi',
      type: 'news',
      summary:
        'Participation in the national launch of the Computational Thinking and Artificial Intelligence (CT & AI) curriculum for Classes III to VIII on 1 April 2026.',
      content:
        'Held at Vigyan Bhawan, New Delhi on 1 April 2026, marking a milestone in national AI and computational thinking education.',
      dateLabel: 'Apr 2026',
      publishedAt: new Date('2026-04-01'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g1.jpg',
      tags: ['Education', 'AI Curriculum'],
    },
    {
      slug: 'ieee-embc-2025-copenhagen',
      title: 'Exoskeleton Therapy Research Presented at 47th IEEE EMBC 2025, Copenhagen',
      type: 'news',
      summary:
        'Paper on exploring familiarization phases to establish baseline sessions in lower-limb exoskeleton therapy for neurological patients presented at IEEE EMBC 2025.',
      content:
        'Presented at the 47th Annual International Conference of the IEEE Engineering in Medicine and Biology Society (EMBC), Copenhagen, 14–17 July 2025.',
      dateLabel: 'Jul 2025',
      publishedAt: new Date('2025-07-16'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g4.jpg',
      tags: ['IEEE EMBC', 'Exoskeleton', 'Neuro-rehabilitation'],
    },
    {
      slug: 'eksonr-disability-and-rehabilitation-2025',
      title: 'EksoNR Gait Rehabilitation Outcomes Study Published in Disability and Rehabilitation',
      type: 'research_update',
      summary:
        'Exploratory study comparing progressive vs. non-progressive neurological impairments from the NeuroInsight MSCA fellowship at Dublin City University.',
      content:
        'Published in Disability and Rehabilitation (Taylor & Francis), examining robotic gait rehabilitation metrics across neurological cohorts.',
      dateLabel: '2025',
      publishedAt: new Date('2025-03-01'),
      status: 'published',
      isFeatured: false,
      tags: ['NeuroInsight', 'EksoNR', 'Journal'],
    },
    {
      slug: 'piecon-2023-best-paper-award',
      title: 'Best Paper Award at PIECON 2023',
      type: 'award',
      summary:
        'Optimization Scheme for Power Transmission in Wireless Sensor Network received the Best Paper Award at PIECON 2023.',
      content: 'Awarded Best Paper at PIECON 2023.',
      dateLabel: '2023',
      publishedAt: new Date('2023-06-01'),
      status: 'published',
      isFeatured: false,
      tags: ['Award', 'PIECON'],
    },
    {
      slug: 'indian-patent-granted-lower-limb-gnn-2023',
      title: 'Indian Patent Granted for Graph-Based Lower-Limb Activity Identification',
      type: 'achievement',
      summary:
        'Indian Patent App. 202311008991 granted for a graph-based machine learning approach to identifying human lower-limb activities.',
      content: 'Indian Patent App. 202311008991 granted in 2023.',
      dateLabel: '2023',
      publishedAt: new Date('2023-04-01'),
      status: 'published',
      isFeatured: false,
      tags: ['Patent', 'GNN', 'sEMG'],
    },
  ];

  for (const item of newsData) {
    await NewsItem.findOneAndUpdate({ slug: item.slug }, item, { upsert: true, new: true });
  }

  // 9. Events (verified)
  const eventsData = [
    {
      slug: 'icvgip-2026-presentation',
      title: 'ICVGIP 2026 — Explainable ECG Waveform Reconstruction Paper Presentation',
      type: 'conference',
      description:
        'Presentation of SMILE Lab paper "From Pixels to Measurements: Explainable ECG Image Classification through Waveform Reconstruction".',
      location: 'ICVGIP 2026',
      startDate: new Date('2026-12-18'),
      status: 'published',
      isFeatured: true,
    },
    {
      slug: 'ct-ai-curriculum-launch-2026',
      title: 'National Launch of CT & AI Curriculum for Classes III–VIII',
      type: 'symposium',
      description:
        'Dr. Ankit Vijayvargiya participated in the launch of the Computational Thinking and Artificial Intelligence curriculum at Vigyan Bhawan.',
      location: 'Vigyan Bhawan, New Delhi',
      startDate: new Date('2026-04-01'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g1.jpg',
    },
    {
      slug: 'ieee-embc-2025-copenhagen-event',
      title: '47th IEEE Engineering in Medicine and Biology Conference (EMBC 2025)',
      type: 'conference',
      description:
        'Presentation on familiarization phases in lower-limb exoskeleton therapy for neurological patients and exhibition of wearable biosignal technologies.',
      location: 'Copenhagen, Denmark',
      startDate: new Date('2025-07-14'),
      endDate: new Date('2025-07-17'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g3.jpg',
    },
  ];

  for (const ev of eventsData) {
    await EventItem.findOneAndUpdate({ slug: ev.slug }, ev, { upsert: true, new: true });
  }

  // 10. Facilities & Infrastructure (factual / CMS-manageable without inventing unverified models)
  const existingFac = await Facility.countDocuments();
  if (existingFac === 0) {
    await Facility.insertMany([
      {
        name: 'Biomedical Signal Acquisition & sEMG Instrumentation Setup',
        category: 'biosignal',
        description:
          'Research instrumentation for surface electromyography (sEMG), electrocardiography (ECG), and wearable inertial movement capture supporting lower-limb and hand-gesture experiments.',
        specifications: [
          'Multi-channel surface EMG measurement & analog front-end prototyping',
          'Wearable IMU (accelerometer & gyroscope) synchronization',
          'Configurable sampling for gait and neuromuscular studies',
        ],
        imageUrl: '/uploads/seed/g5.jpg',
        status: 'available',
        isPublished: true,
        displayOrder: 1,
      },
      {
        name: 'Deep Learning & Medical Image Computing Workstations',
        category: 'computing',
        description:
          'Dedicated computing environment at Faculty Block 4, DAU for training graph neural networks, Bayesian gait models, and explainable CNN imaging pipelines.',
        specifications: [
          'Deep learning training pipelines (PyTorch / TensorFlow)',
          'Explainable AI (LIME / SHAP) & signal decomposition (WD-EEMD) toolchains',
          'Medical radiograph & ECG waveform reconstruction workflows',
        ],
        status: 'available',
        isPublished: true,
        displayOrder: 2,
      },
      {
        name: 'Collaborative Neuro-Rehabilitation & Exoskeleton Research',
        category: 'rehabilitation',
        description:
          'Collaborative clinical research capabilities built with international partners (including Dublin City University NeuroInsight MSCA network) for robotic exoskeleton gait analysis.',
        specifications: [
          'EksoNR clinical gait telemetry analysis',
          'Baseline familiarization & longitudinal recovery modeling',
          'Cross-institutional rehabilitation data protocols',
        ],
        imageUrl: '/uploads/seed/g4.jpg',
        status: 'collaborative',
        isPublished: true,
        displayOrder: 3,
      },
    ]);
  }

  console.log('[Seed] Successfully seeded SMILE Lab MongoDB database.');
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const clean = process.argv.includes('--clean');
  connectDatabase()
    .then(() => runSeed({ clean }))
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]', err);
      process.exit(1);
    });
}
