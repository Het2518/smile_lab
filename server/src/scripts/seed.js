import fs from 'fs/promises';
import path from 'path';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { UPLOADS_ROOT } from '../config/env.js';
import { EventItem } from '../models/EventItem.js';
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
    year: 2026,
    title:
      'Gait Rehabilitation Outcomes with EksoNR: An Exploratory Study Comparing Progressive vs. Non-Progressive Neurological Impairments',
    authors: ['A. Vijayvargiya', 'R. Langan', 'D. Byrne', 'R. Kumar', 'K. Moran'],
    venue: 'Disability and Rehabilitation, Taylor & Francis',
    doi: '10.1080/09638288.2026.2635931',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2026,
    title:
      'BAYES-GAIT: A Bayesian Deep Neural Network for Continuous Gait Reference Trajectory Generation Using an Enhanced Loss Function',
    authors: ['B. Singh', 'A. Vijayvargiya', 'Patel', 'R. Kumar'],
    venue: 'IEEE Access',
    doi: '10.1109/ACCESS.2026.3668233',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2025,
    title: 'L-SHADE Optimized Learning Framework for sEMG Hand Gesture Recognition',
    authors: ['N. Gehlot', 'A. Vijayvargiya', 'A. Jena', 'R. Kumar'],
    venue: 'Scientific Reports, Nature Portfolio',
    doi: '10.1038/s41598-025-20076-9',
    isFeatured: true,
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
    category: 'Journal',
    year: 2024,
    title:
      'S-WD-EEMD: A Hybrid Framework for Imbalanced sEMG Signal Analysis in Diagnosis of Human Knee Abnormality',
    authors: ['A. Vijayvargiya', 'Sinha', 'N. Gehlot', 'A. Jena', 'R. Kumar'],
    venue: 'PLoS One',
    doi: '10.1371/journal.pone.0301263',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2024,
    title: 'supDQN: Supervised Rewarding Strategy Driven Deep Q-Network for sEMG Signal Decontamination',
    authors: ['A. Jena', 'N. Gehlot', 'R. Kumar', 'A. Vijayvargiya'],
    venue: 'IEEE Access',
    doi: '10.1109/ACCESS.2024.3405572',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2023,
    title:
      'PC-GNN: Pearson Correlation-based Graph Neural Network for Recognition of Human Lower Limb Activity using sEMG Signal',
    authors: ['A. Vijayvargiya', 'R. Kumar', 'P. Sharma'],
    venue: 'IEEE Transactions on Human-Machine Systems, 53(6), 945–954',
    doi: '10.1109/THMS.2023.3319356',
    isFeatured: true,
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
    year: 2022,
    title:
      'Hardware Implementation for Lower Limb Surface EMG Measurement and Analysis using Explainable-AI for Activity Recognition',
    authors: ['A. Vijayvargiya', 'B. Singh', 'R. Kumar', 'N. Dey'],
    venue: 'IEEE Transactions on Instrumentation and Measurement',
    doi: '10.1109/TIM.2022.3198443',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2021,
    title: 'A hybrid WD-EEMD sEMG feature extraction technique for lower limb activity recognition',
    authors: ['A. Vijayvargiya', 'V. Gupta', 'R. Kumar', 'N. Dey', 'J. M. R. S. Tavares'],
    venue: 'IEEE Sensors Journal, 21(18), 20431–20439',
    doi: '10.1109/JSEN.2021.3095594',
    isFeatured: true,
  },
  {
    category: 'Journal',
    year: 2021,
    title: 'Human knee abnormality detection from imbalanced sEMG data',
    authors: ['A. Vijayvargiya', 'C. Prakash', 'R. Kumar', 'S. Bansal', 'J. M. R. S. Tavares'],
    venue: 'Biomedical Signal Processing and Control, 66, 102406',
    doi: '10.1016/j.bspc.2021.102406',
    isFeatured: true,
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
      caption: 'At the Science Partner Journals (SPJ) booth, IEEE EMBC 2025',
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
      caption: 'Testing a wearable EEG headset in the IEEE EMBC exhibition hall',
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
        subheading: 'SMILe Lab · Dhirubhai Ambani University, Gandhinagar',
        description:
          'We build trustworthy AI for healthcare: decoding muscle, cardiac, neural, and movement signals alongside medical images so clinical diagnosis and rehabilitation are faster, fairer, and explainable.',
        primaryCtaLabel: 'Openings & Join Us',
        primaryCtaHref: '/openings',
        secondaryCtaLabel: 'Research & Projects',
        secondaryCtaHref: '/research',
        monitorEnabled: true,
        heroImageUrl: '/uploads/seed/g3.jpg',
        slides: [
          {
            imageUrl: '/uploads/seed/g3.jpg',
            title: 'AI for Healthcare, Biosignals & Rehabilitation',
            caption: '47th IEEE EMBS International Conference (EMBC 2025), Copenhagen, Denmark',
            ctaLabel: 'Explore Research & Projects',
            ctaHref: '/research',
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
            imageUrl: '/uploads/seed/g1.jpg',
            title: 'National AI & Computational Thinking Initiatives',
            caption: 'Launch of the CT & AI Curriculum for Classes III–VIII, Vigyan Bhawan, New Delhi (April 2026)',
            ctaLabel: 'Latest News',
            ctaHref: '/news',
          },
          {
            imageUrl: '/uploads/seed/g2.jpg',
            title: 'Translational Biomedical Publications',
            caption: 'Connecting academic signal intelligence with clinical diagnostics and rehabilitation',
            ctaLabel: 'Browse Publications',
            ctaHref: '/publications',
          },
        ],
      },
      tickerItems: [
        'PhD admissions open in AI for Healthcare (Winter 2026–27): up to 2 positions, apply by 30 November 2026',
        'Paper accepted at ICVGIP 2026: Explainable ECG Image Classification through Waveform Reconstruction',
        'EksoNR Gait Rehabilitation study published in Disability and Rehabilitation (2026)',
      ],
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
          'Build clinically interpretable medical imaging and tiny object detection models for clinical screening.',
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
          'Official research laboratory website for SMILE Lab at Dhirubhai Ambani University (formerly DA-IICT), led by Dr. Ankit Vijayvargiya.',
        keywords: [
          'SMILE Lab',
          'DAU',
          'DA-IICT',
          'Dr. Ankit Vijayvargiya',
          'Biomedical Signal Processing',
          'HAR',
          'ECG',
          'BCI',
          'Tiny Object Detection',
        ],
      },
    },
    { upsert: true, new: true },
  );

  // 2. Navigation Menus (Strict 8-item redesign structure)
  await NavigationMenu.deleteMany({});
  await NavigationMenu.insertMany([
    { label: 'Home', path: '/', location: 'header', order: 0, isVisible: true },
    { label: 'People', path: '/people', location: 'header', order: 1, isVisible: true },
    { label: 'Research & Projects', path: '/research', location: 'header', order: 2, isVisible: true },
    { label: 'Publications', path: '/publications', location: 'header', order: 3, isVisible: true },
    { label: 'News', path: '/news', location: 'header', order: 4, isVisible: true },
    { label: 'Activities', path: '/activities', location: 'header', order: 5, isVisible: true },
    { label: 'Openings', path: '/openings', location: 'header', order: 6, isVisible: true },
    { label: 'Contact', path: '/contact', location: 'header', order: 7, isVisible: true },
    { label: 'Home', path: '/', location: 'footer', order: 0, isVisible: true },
    { label: 'People', path: '/people', location: 'footer', order: 1, isVisible: true },
    { label: 'Research & Projects', path: '/research', location: 'footer', order: 2, isVisible: true },
    { label: 'Publications', path: '/publications', location: 'footer', order: 3, isVisible: true },
    { label: 'News', path: '/news', location: 'footer', order: 4, isVisible: true },
    { label: 'Activities', path: '/activities', location: 'footer', order: 5, isVisible: true },
    { label: 'Openings', path: '/openings', location: 'footer', order: 6, isVisible: true },
    { label: 'Contact', path: '/contact', location: 'footer', order: 7, isVisible: true },
  ]);

  // 3. Homepage Sections
  const defaultSections = [
    {
      key: 'hero',
      sectionType: 'hero',
      title: 'Signal and Medical Image Learning Lab',
      subtitle: 'SMILe Lab · Dhirubhai Ambani University, Gandhinagar',
      description: 'Full-width slideshow & laboratory identity',
      isEnabled: true,
      order: 0,
      backgroundStyle: 'navy',
    },
    {
      key: 'about_overview',
      sectionType: 'custom',
      title: 'About SMILE Lab',
      subtitle: 'Vision, Mission & Research Approach',
      description: 'Integrated laboratory introduction below the hero.',
      isEnabled: true,
      order: 1,
      backgroundStyle: 'default',
    },
    {
      key: 'research_areas',
      sectionType: 'research_areas',
      title: 'Research Themes & Projects',
      subtitle: 'Focused investigations across HAR, ECG & Biosignals, BCI, and Tiny Object Detection',
      isEnabled: true,
      order: 2,
      backgroundStyle: 'alt',
      maxItems: 6,
      ctaLabel: 'Explore Research & Projects',
      ctaHref: '/research',
    },
    {
      key: 'faculty_spotlight',
      sectionType: 'faculty_spotlight',
      title: 'Principal Investigator',
      subtitle: 'School of Technology, Dhirubhai Ambani University (formerly DA-IICT)',
      isEnabled: true,
      order: 3,
      backgroundStyle: 'default',
      ctaLabel: 'Official Faculty Profile',
      ctaHref: 'https://daiict.ac.in/faculty/ankit-vijayvargiya',
    },
    {
      key: 'news_and_patents',
      sectionType: 'news_and_patents',
      title: 'News, Announcements & Achievements',
      subtitle: 'Recent milestones, paper acceptances, and lab announcements',
      isEnabled: true,
      order: 4,
      backgroundStyle: 'alt',
      maxItems: 6,
      ctaLabel: 'Open Newsroom',
      ctaHref: '/news',
    },
    {
      key: 'featured_publications',
      sectionType: 'featured_publications',
      title: 'Recent & Highlighted Publications',
      subtitle: 'Selected peer-reviewed journals and conferences',
      isEnabled: true,
      order: 5,
      backgroundStyle: 'default',
      maxItems: 6,
      ctaLabel: 'Browse All Publications',
      ctaHref: '/publications',
    },
    {
      key: 'openings_cta',
      sectionType: 'openings_cta',
      title: 'Join SMILE Lab',
      subtitle: 'Openings for PhD, M.Tech, B.Tech thesis projects, and internships',
      isEnabled: true,
      order: 6,
      backgroundStyle: 'navy',
      ctaLabel: 'View Openings & Apply',
      ctaHref: '/openings',
    },
  ];

  await HomepageSection.deleteMany({});
  await HomepageSection.insertMany(defaultSections);

  // 4. Researchers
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
        'Dr. Ankit Vijayvargiya works on AI for health, with a focus on biomedical signal processing and human activity recognition. He earned his PhD at MNIT Jaipur, then held a postdoctoral fellowship in the NeuroInsight Marie Skłodowska-Curie Actions (MSCA) programme at Dublin City University, Ireland, studying data-driven robotic rehabilitation for people with incomplete spinal cord injury. He has also served as a Visiting Researcher at Khalifa University, UAE.',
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
          institution: 'SKIT Jaipur',
          year: '2010',
        },
      ],
      researchInterests: [
        'Biomedical Signal Processing',
        'Human Activity Recognition (HAR)',
        'ECG & Explainable Health AI',
        'Brain-Computer Interface (BCI)',
        'Neural Rehabilitation & Gait Analysis',
        'Wearable Sensor Technologies',
      ],
      technicalInterests: ['sEMG', 'ECG', 'EEG', 'Explainable AI', 'Graph Neural Networks', 'Exoskeleton Robotics'],
      currentResearchWork:
        'Leading SMILE Lab at Dhirubhai Ambani University on explainable biosignal intelligence, BCI, robotic gait rehabilitation, and medical imaging.',
      teaching: ['Introduction to Programming', 'Object Oriented Programming'],
      achievements: [
        'Marie Skłodowska-Curie Actions (MSCA) NeuroInsight Postdoctoral Fellow, Dublin City University',
        'Visiting Researcher, Khalifa University, UAE',
        'Best Paper Award, PIECON 2023',
        'Senior Member, IEEE & Associate Member, Institution of Engineers (India)',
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
      designation: 'M.Tech Student (Machine Learning)',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio:
        'M.Tech student in Machine Learning at DAU (formerly DA-IICT), focusing on Deep Learning, Computer Vision, NLP, and Full-Stack AI systems.',
      biography:
        'Het Monpara is pursuing an M.Tech in Machine Learning at Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar.',
      education: [
        {
          degree: 'M.Tech in Machine Learning (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: ['Machine Learning', 'Deep Learning', 'Computer Vision', 'Biomedical AI'],
      technicalInterests: ['PyTorch', 'Computer Vision', 'NLP', 'Full-Stack Systems'],
      links: {
        github: 'https://github.com/Het2518',
        website: 'https://hetmonpara.in/',
      },
      displayOrder: 2,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'jay-senjaliya',
      name: 'Jay Senjaliya',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar.',
      biography:
        'Jay Senjaliya is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University, Gandhinagar.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      links: {},
      displayOrder: 3,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'hirak-shah',
      name: 'Hirak Shah',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar.',
      biography:
        'Hirak Shah is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University, Gandhinagar.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      links: {},
      displayOrder: 4,
      isVisible: true,
      isProfileIncomplete: true,
    },
    {
      slug: 'kathan-shah',
      name: 'Kathan Shah',
      category: 'mtech',
      designation: 'M.Tech Student',
      affiliation: 'SMILE Lab, Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
      shortBio: 'M.Tech Research Student at SMILE Lab, DAU Gandhinagar.',
      biography:
        'Kathan Shah is an M.Tech Research Student at SMILE Lab, Dhirubhai Ambani University, Gandhinagar.',
      education: [
        {
          degree: 'M.Tech (Pursuing)',
          institution: 'Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar',
        },
      ],
      researchInterests: [],
      technicalInterests: [],
      links: {},
      displayOrder: 5,
      isVisible: true,
      isProfileIncomplete: true,
    },
  ];

  for (const st of mtechStudents) {
    await Researcher.findOneAndUpdate({ slug: st.slug }, st, { upsert: true, new: true });
  }

  // 5. Research Areas (Unified Research & Projects pillars)
  const areaData = [
    {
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
      methodologies: [
        'Custom hardware sEMG acquisition & real-time filtering',
        'Graph Neural Networks (PC-GNN) & Voting 1D-CNNs',
        'Explainable AI (LIME / sXFS-HGR) feature attribution',
      ],
      keywords: ['HAR', 'sEMG', 'PC-GNN', 'Hand Gestures', 'Wearable IMU'],
      iconKey: 'footprints',
      displayOrder: 1,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'ecg-and-biomedical-signal-processing',
      title: 'ECG and Biomedical Signal Processing',
      shortTitle: 'ECG & Biosignals',
      summary:
        'Signal decontamination, hybrid wavelet-EMD decomposition, and explainable ECG waveform reconstruction from clinical paper scans and raw sensors.',
      introduction:
        'Physiological signals (ECG, sEMG) are routinely corrupted by baseline wander, motion artifacts, or stored only as clinical printout scans.',
      motivation:
        'Extracting clean, calibrated physiological waveforms lets models provide verifiable interval and morphological evidence to clinicians.',
      objectives: [
        'Reconstruct diagnostic 1D ECG waveforms from clinical ECG images for explainable cardiac classification.',
        'Decontaminate noisy sEMG signals via Supervised Deep Q-Networks (supDQN).',
        'Apply hybrid WD-EEMD & S-WD-EEMD pipelines for imbalanced neuromuscular datasets.',
      ],
      methodologies: [
        'ECG image-to-waveform reconstruction (ICVGIP 2026)',
        'WD-EEMD & S-WD-EEMD time-frequency decomposition',
        'supDQN reinforcement-learning signal decontamination',
      ],
      keywords: ['ECG', 'sEMG', 'Waveform Reconstruction', 'WD-EEMD', 'supDQN'],
      iconKey: 'activity',
      displayOrder: 2,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'brain-computer-interface',
      title: 'Brain-Computer Interface (BCI)',
      shortTitle: 'BCI & Neuro-AI',
      summary:
        'Motor imagery EEG decoding, silent speech EMG interfaces, and non-invasive neuro-rehabilitation pipelines for assistive communication and control.',
      introduction:
        'Brain-Computer Interfaces and neuromuscular silent speech technologies create direct communication and control channels for individuals with motor or speech impairments.',
      motivation:
        'Low signal-to-noise ratio in scalp EEG and session-to-session variability demand adaptive deep representation learning.',
      objectives: [
        'Develop motor imagery EEG classification pipelines for neuro-rehabilitation and assistive control.',
        'Investigate surface EMG-based silent speech recognition interfaces.',
        'Evaluate wearable dry-electrode EEG acquisition in practical environments.',
      ],
      methodologies: [
        'Motor imagery spectral-spatial EEG representation',
        'Wearable EEG & neuromuscular signal fusion',
        'Domain adaptation across subjects and sessions',
      ],
      keywords: ['BCI', 'Motor Imagery', 'EEG', 'Silent Speech', 'Neuro-AI'],
      iconKey: 'brain',
      coverImageUrl: '/uploads/seed/g5.jpg',
      displayOrder: 3,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'tiny-object-detection',
      title: 'Tiny Object Detection',
      shortTitle: 'Tiny Object Detection',
      summary:
        'High-precision detection and localization of small-scale anatomical anomalies and fine visual targets in medical and real-world imagery.',
      introduction:
        'Detecting tiny structures—such as subtle lesions, micro-patterns in radiographs, and small visual targets—remains difficult for standard downsampling CNNs.',
      motivation:
        'Standard deep detectors lose fine spatial detail in early pooling layers, hurting recall on small, clinically critical findings.',
      objectives: [
        'Design multi-scale feature preservation and attention modules for small-target localization.',
        'Improve detection sensitivity in medical radiographs and cluttered visual scenes.',
      ],
      methodologies: [
        'Multi-scale feature pyramid & high-resolution attention fusion',
        'Lightweight anchor-free / transformer-assisted detection heads',
        'Explainable region-of-interest localization',
      ],
      keywords: ['Tiny Object Detection', 'Computer Vision', 'Medical Imaging', 'ROI Localization'],
      iconKey: 'scan-line',
      displayOrder: 4,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'neural-rehabilitation',
      title: 'Neural Rehabilitation & Gait Analysis',
      shortTitle: 'Neural Rehab & Gait',
      summary:
        'Robotic exoskeleton therapy (EksoNR) outcome modeling, continuous gait trajectory synthesis (BAYES-GAIT), and knee abnormality screening.',
      introduction:
        'Data-driven modeling of gait kinematics and robotic assistance empowers clinicians to personalize rehabilitation for neurological patients.',
      motivation:
        'Distinguishing early familiarization phases from true motor recovery helps clinicians optimize exoskeleton therapy protocols.',
      objectives: [
        'Quantify EksoNR rehabilitation outcomes across progressive vs. non-progressive neurological impairments.',
        'Synthesize continuous gait reference trajectories across speeds and inclines via Bayesian deep learning.',
      ],
      methodologies: [
        'Bayesian Deep Neural Networks (BAYES-GAIT)',
        'Longitudinal clinical exoskeleton telemetry modeling',
        'Imbalanced sEMG knee pathology detection',
      ],
      keywords: ['EksoNR', 'Gait Analysis', 'BAYES-GAIT', 'Exoskeleton'],
      iconKey: 'heart-pulse',
      coverImageUrl: '/uploads/seed/g3.jpg',
      displayOrder: 5,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
    {
      slug: 'assistive-healthcare-technologies',
      title: 'Medical Imaging & Explainable Health AI',
      shortTitle: 'Medical Imaging & XAI',
      summary:
        'Pediatric chest X-ray diagnosis for bronchiolitis and pneumonia, Alzheimer’s MRI comparison, and LIME-based clinical risk scoring.',
      introduction:
        'Accessible AI screening tools must pair strong diagnostic sensitivity with clear visual and feature-level clinical explanations.',
      motivation:
        'Clinicians require transparent rationale—not opaque probability scores—before acting on automated screening outputs.',
      objectives: [
        'Classify pediatric chest radiographs for bronchiolitis and pneumonia.',
        'Build LIME-explainable clinical risk models for chronic kidney disease and diagnostic imaging.',
      ],
      methodologies: [
        'CNN-LVQ hybrid medical image classification',
        'LIME & saliency-based clinical explainability',
      ],
      keywords: ['Chest X-ray', 'XAI', 'LIME', 'Clinical AI'],
      iconKey: 'shield-check',
      displayOrder: 6,
      researcherIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
    },
  ];

  await ResearchArea.deleteMany({});
  const areaDocs = await ResearchArea.insertMany(areaData);
  const areaBySlug = Object.fromEntries(areaDocs.map((a) => [a.slug, a._id]));

  // 6. Publications
  await Publication.deleteMany({});
  const pubDocs = [];
  for (const p of VERIFIED_PUBLICATIONS) {
    const slug = slugify(`${p.year || 'pub'}-${p.title}`).slice(0, 110);
    const matchedAreas = [];
    const lowerTitle = p.title.toLowerCase();
    if (lowerTitle.includes('activity recognition') || lowerTitle.includes('gesture') || lowerTitle.includes('finger') || lowerTitle.includes('pc-gnn')) {
      matchedAreas.push(areaBySlug['human-activity-recognition']);
    }
    if (lowerTitle.includes('semg') || lowerTitle.includes('ecg') || lowerTitle.includes('decontamination') || lowerTitle.includes('wd-eemd')) {
      matchedAreas.push(areaBySlug['ecg-and-biomedical-signal-processing']);
    }
    if (lowerTitle.includes('eksonr') || lowerTitle.includes('exoskeleton') || lowerTitle.includes('gait') || lowerTitle.includes('knee') || lowerTitle.includes('biped')) {
      matchedAreas.push(areaBySlug['neural-rehabilitation']);
    }
    if (lowerTitle.includes('x-ray') || lowerTitle.includes('covid') || lowerTitle.includes('kidney') || lowerTitle.includes('alzheimer') || lowerTitle.includes('lime')) {
      matchedAreas.push(areaBySlug['assistive-healthcare-technologies']);
    }

    const doc = await Publication.create({
      ...p,
      slug,
      highlightAuthor: 'A. Vijayvargiya',
      researchAreaIds: [...new Set(matchedAreas.filter(Boolean))],
      researcherIds: [piDoc._id],
      isPublished: true,
    });
    pubDocs.push(doc);
  }

  // 7. Projects (Linked directly to unified Research & Projects categories)
  await Project.deleteMany({});
  await Project.insertMany([
    {
      slug: 'hardware-xai-semg-har',
      title: 'Hardware Implementation & Explainable-AI for Lower-Limb sEMG Human Activity Recognition',
      status: 'ongoing',
      overview:
        'Custom multi-channel surface EMG acquisition hardware integrated with Pearson Correlation Graph Neural Networks (PC-GNN) and LIME/XAI attribution for lower-limb activity recognition.',
      problemStatement:
        'Wearable sEMG activity recognition requires low-noise acquisition electronics paired with transparent explanations of muscle channel contributions.',
      objectives: [
        'Design and validate hardware front-end instrumentation for lower-limb sEMG capture.',
        'Model inter-channel muscle correlations using PC-GNN.',
        'Provide clinician-interpretable XAI explanations alongside real-time recognition.',
      ],
      methodology:
        'Hardware sEMG front-end co-designed with hybrid WD-EEMD decomposition and graph neural classification.',
      technologies: ['sEMG Hardware', 'PC-GNN', 'PyTorch', 'Explainable AI', 'WD-EEMD'],
      outcomes: [
        'Published in IEEE Transactions on Instrumentation and Measurement and IEEE Transactions on Human-Machine Systems.',
        'Indian Patent App. 202311008991 granted.',
      ],
      researchAreaIds: [areaBySlug['human-activity-recognition'], areaBySlug['ecg-and-biomedical-signal-processing']],
      teamIds: [piDoc._id],
      publicationIds: pubDocs.filter((d) => d.title.includes('Hardware Implementation') || d.title.includes('PC-GNN')).map((d) => d._id),
      isFeatured: true,
      isPublished: true,
      displayOrder: 1,
    },
    {
      slug: 'explainable-ecg-waveform-reconstruction',
      title: 'From Pixels to Measurements: Explainable ECG Image Classification via Waveform Reconstruction',
      status: 'ongoing',
      overview:
        'Reconstructing calibrated 1D cardiac lead waveforms from clinical paper/image ECG scans to enable transparent, measurement-grounded cardiac diagnosis.',
      problemStatement:
        'Clinicians frequently work with scanned ECG printouts where standard 2D CNNs cannot expose P-QRS-T interval measurements.',
      objectives: [
        'Extract and digitize multi-lead ECG traces from clinical image scans.',
        'Classify cardiac conditions with physiologically verifiable waveform explanations.',
      ],
      methodology: 'Computer vision grid/trace extraction coupled with 1D signal reconstruction and explainable cardiac classification.',
      technologies: ['ECG Signal Processing', 'Waveform Reconstruction', 'Computer Vision', 'Explainable AI'],
      outcomes: ['Paper accepted at ICVGIP 2026.'],
      researchAreaIds: [areaBySlug['ecg-and-biomedical-signal-processing'], areaBySlug['assistive-healthcare-technologies']],
      teamIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
      displayOrder: 2,
    },
    {
      slug: 'bci-motor-imagery-and-silent-speech',
      title: 'Motor Imagery Brain-Computer Interfaces & EMG Silent Speech Recognition',
      status: 'ongoing',
      overview:
        'Developing non-invasive motor imagery EEG decoding and surface EMG-based silent speech recognition pipelines for neuro-rehabilitation and assistive communication.',
      problemStatement:
        'Non-invasive BCI and silent speech systems suffer from cross-session variability and subtle neuromuscular signal overlap.',
      objectives: [
        'Evaluate wearable EEG acquisition and motor imagery decoding models.',
        'Develop EMG-based silent speech recognition architectures for assistive HMI.',
      ],
      methodology: 'Spectral-spatial EEG feature learning and multi-channel neuromuscular pattern decoding.',
      technologies: ['Wearable EEG', 'Motor Imagery BCI', 'Silent Speech sEMG', 'Deep Learning'],
      outcomes: ['Active PhD research track for Winter 2026–27 at SMILE Lab.'],
      researchAreaIds: [areaBySlug['brain-computer-interface']],
      teamIds: [piDoc._id],
      coverImageUrl: '/uploads/seed/g5.jpg',
      isFeatured: true,
      isPublished: true,
      displayOrder: 3,
    },
    {
      slug: 'tiny-object-detection-clinical-vision',
      title: 'Tiny Object Detection & Small-Scale Anomaly Localization in Visual Diagnostics',
      status: 'ongoing',
      overview:
        'High-resolution feature preservation and attention-guided localization for detecting tiny objects and subtle pathological regions in medical and complex imagery.',
      problemStatement:
        'Aggressive spatial downsampling in conventional object detectors degrades recall for small-scale lesions and tiny visual targets.',
      objectives: [
        'Preserve fine spatial cues across multi-scale feature pyramids.',
        'Improve localization accuracy on small medical and visual anomalies.',
      ],
      methodology: 'Multi-scale feature fusion, high-resolution attention mechanisms, and lightweight detection heads.',
      technologies: ['Tiny Object Detection', 'Deep Learning', 'Feature Pyramid Networks', 'Medical Imaging'],
      outcomes: ['Ongoing SMILE Lab computer vision & medical imaging initiative.'],
      researchAreaIds: [areaBySlug['tiny-object-detection'], areaBySlug['assistive-healthcare-technologies']],
      teamIds: [piDoc._id],
      isFeatured: true,
      isPublished: true,
      displayOrder: 4,
    },
    {
      slug: 'eksonr-robotic-gait-rehabilitation',
      title: 'Data-Driven Gait Rehabilitation & Familiarization Modeling with EksoNR Exoskeletons',
      status: 'completed',
      overview:
        'Exploratory clinical and machine-learning investigation of EksoNR robotic exoskeleton therapy outcomes and familiarization baseline sessions in neurological patients.',
      problemStatement:
        'Patient familiarization effects confound early clinical baseline measurements during robotic exoskeleton rehabilitation.',
      objectives: [
        'Compare EksoNR outcomes across progressive vs. non-progressive neurological impairments.',
        'Establish data-driven familiarization criteria for baseline therapy sessions.',
      ],
      methodology:
        'Longitudinal clinical gait telemetry and Bayesian trajectory modeling initiated under the NeuroInsight MSCA fellowship at Dublin City University.',
      technologies: ['EksoNR Telemetry', 'BAYES-GAIT', 'Gait Kinematics', 'Python'],
      outcomes: [
        'Published in Disability and Rehabilitation (2026).',
        'Presented at 47th IEEE EMBC 2025, Copenhagen.',
      ],
      researchAreaIds: [areaBySlug['neural-rehabilitation']],
      teamIds: [piDoc._id],
      publicationIds: pubDocs.filter((d) => d.title.includes('EksoNR') || d.title.includes('Familiarization')).map((d) => d._id),
      coverImageUrl: '/uploads/seed/g3.jpg',
      isFeatured: true,
      isPublished: true,
      displayOrder: 5,
    },
  ]);

  // 8. News (Announcements, Latest News, Achievements)
  await NewsItem.deleteMany({});
  await NewsItem.insertMany([
    {
      slug: 'phd-admissions-winter-2026-27',
      title: 'PhD Admissions Open for Winter 2026–27 in AI for Healthcare',
      type: 'announcement',
      summary:
        'Up to 2 PhD scholar positions available at SMILE Lab, DAU in biomedical signal AI, BCI, and EMG silent speech interfaces. Apply by 30 November 2026.',
      content:
        'Regular and Part-Time PhD positions at School of Technology, Dhirubhai Ambani University (formerly DA-IICT). Stipend: ₹35,000/month (Years 1–2) and ₹40,000/month (Years 3–5).',
      dateLabel: 'Nov 2026',
      publishedAt: new Date('2026-10-20'),
      status: 'published',
      isFeatured: true,
      tags: ['PhD Admissions', 'Openings'],
    },
    {
      slug: 'mtech-btech-projects-open',
      title: 'Inviting M.Tech, B.Tech & Summer Research Intern Applications',
      type: 'announcement',
      summary:
        'Applications open via our dedicated Openings portal for semester projects and internships in HAR, ECG, BCI, and Tiny Object Detection.',
      content:
        'Interested students with backgrounds in Python, PyTorch, signal processing, or computer vision can apply directly through the Openings page.',
      dateLabel: '2026',
      publishedAt: new Date('2026-10-05'),
      status: 'published',
      isFeatured: true,
      tags: ['M.Tech', 'Internships'],
    },
    {
      slug: 'icvgip-2026-ecg-paper-accepted',
      title: 'Paper Accepted at ICVGIP 2026 on Explainable ECG Waveform Reconstruction',
      type: 'achievement',
      summary:
        'Congratulations to Deep Manish Bhatt on paper acceptance at ICVGIP 2026: “From Pixels to Measurements: Explainable ECG Image Classification through Waveform Reconstruction.”',
      content:
        'Work from SMILE Lab bridging clinical ECG printouts and explainable 1D waveform diagnosis has been accepted at ICVGIP 2026.',
      dateLabel: '2026',
      publishedAt: new Date('2026-09-10'),
      status: 'published',
      isFeatured: true,
      tags: ['ICVGIP 2026', 'ECG'],
    },
    {
      slug: 'ct-ai-curriculum-launch-vigyan-bhawan-2026',
      title: 'Launch of National Computational Thinking & AI Curriculum at Vigyan Bhawan',
      type: 'news',
      summary:
        'Participation in the launch of the Computational Thinking and Artificial Intelligence (CT & AI) curriculum for Classes III to VIII at Vigyan Bhawan, New Delhi.',
      content:
        'Held on 1 April 2026 at Vigyan Bhawan, New Delhi, advancing foundational AI education across schools.',
      dateLabel: 'Apr 2026',
      publishedAt: new Date('2026-04-01'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g1.jpg',
      tags: ['Vigyan Bhawan', 'AI Curriculum'],
    },
    {
      slug: 'eksonr-disability-and-rehabilitation-2026',
      title: 'EksoNR Gait Rehabilitation Outcomes Study Published in Disability and Rehabilitation',
      type: 'news',
      summary:
        'Exploratory study comparing progressive vs. non-progressive neurological impairments in EksoNR robotic therapy published in Taylor & Francis.',
      content:
        'Collaborative study from the NeuroInsight MSCA fellowship at Dublin City University.',
      dateLabel: '2026',
      publishedAt: new Date('2026-02-15'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g3.jpg',
      externalUrl: 'https://doi.org/10.1080/09638288.2026.2635931',
      tags: ['EksoNR', 'Journal'],
    },
    {
      slug: 'ieee-embc-2025-copenhagen',
      title: 'SMILE Lab Presents Exoskeleton Therapy Research at 47th IEEE EMBC 2025',
      type: 'news',
      summary:
        'Presented research on familiarization phases in lower-limb exoskeleton therapy and explored wearable EEG systems at IEEE EMBC 2025 in Copenhagen.',
      content:
        '47th Annual International Conference of the IEEE Engineering in Medicine and Biology Society (EMBC), Copenhagen, 14–17 July 2025.',
      dateLabel: 'Jul 2025',
      publishedAt: new Date('2025-07-16'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g4.jpg',
      tags: ['IEEE EMBC', 'Copenhagen'],
    },
    {
      slug: 'scientific-reports-lshade-2025',
      title: 'sEMG Hand Gesture Recognition Paper Published in Scientific Reports',
      type: 'achievement',
      summary:
        'L-SHADE Optimized Learning Framework for sEMG Hand Gesture Recognition published in Nature Portfolio Scientific Reports (2025).',
      content: 'DOI: 10.1038/s41598-025-20076-9',
      dateLabel: '2025',
      publishedAt: new Date('2025-05-01'),
      status: 'published',
      isFeatured: false,
      externalUrl: 'https://doi.org/10.1038/s41598-025-20076-9',
      tags: ['Scientific Reports', 'sEMG'],
    },
    {
      slug: 'jay-kumar-infosys-selection',
      title: 'Congratulations to Jay Kumar on Selection at Infosys',
      type: 'achievement',
      summary: 'Congratulations to Jay Kumar on his industry placement selection by Infosys.',
      content: 'Student milestone recognized by SMILE Lab.',
      dateLabel: '2026',
      publishedAt: new Date('2026-08-20'),
      status: 'published',
      isFeatured: false,
      tags: ['Placement', 'Achievement'],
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
      tags: ['Best Paper', 'PIECON'],
    },
    {
      slug: 'indian-patent-granted-lower-limb-gnn-2023',
      title: 'Indian Patent Granted for Graph-Based Lower-Limb Activity Identification',
      type: 'achievement',
      summary:
        'Indian Patent App. 202311008991 granted for a graph-based machine learning approach to identifying human lower-limb activities.',
      content: 'Indian Patent App. 202311008991 granted.',
      dateLabel: '2023',
      publishedAt: new Date('2023-04-01'),
      status: 'published',
      isFeatured: false,
      tags: ['Patent', 'Granted'],
    },
  ]);

  // 9. Activities (EventItem — Image-based Activities gallery)
  await EventItem.deleteMany({});
  await EventItem.insertMany([
    {
      slug: 'ct-ai-curriculum-launch-2026',
      title: 'Launch of Computational Thinking & AI Curriculum (Classes III–VIII)',
      type: 'symposium',
      description:
        'National launch ceremony at Vigyan Bhawan, New Delhi, contributing to school-level AI and computational thinking education.',
      location: 'Vigyan Bhawan, New Delhi',
      startDate: new Date('2026-04-01'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g1.jpg',
    },
    {
      slug: 'ieee-embc-2025-copenhagen-event',
      title: '47th IEEE Engineering in Medicine & Biology Conference (EMBC 2025)',
      type: 'conference',
      description:
        'Presenting research on lower-limb exoskeleton therapy familiarization phases in Copenhagen, Denmark.',
      location: 'Copenhagen, Denmark',
      startDate: new Date('2025-07-14'),
      endDate: new Date('2025-07-17'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g3.jpg',
    },
    {
      slug: 'ieee-embc-research-networking-2025',
      title: 'International Biomedical Research Collaboration at IEEE EMBC 2025',
      type: 'conference',
      description:
        'Connecting with fellow biomedical engineering researchers and international collaborators during IEEE EMBC 2025.',
      location: 'Bella Center, Copenhagen',
      startDate: new Date('2025-07-15'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g4.jpg',
    },
    {
      slug: 'wearable-eeg-bci-exhibition-2025',
      title: 'Wearable EEG & Brain-Computer Interface Hardware Exploration',
      type: 'workshop',
      description:
        'Hands-on testing of wireless multi-channel wearable EEG headsets in the exhibition hall.',
      location: 'IEEE EMBC Exhibition Hall, Copenhagen',
      startDate: new Date('2025-07-16'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g5.jpg',
    },
    {
      slug: 'science-partner-journals-booth-2025',
      title: 'Science Partner Journals (SPJ) Academic Publishing Outreach',
      type: 'seminar',
      description:
        'At the Science Partner Journals (SPJ) booth exploring BMEF, Cyborg and Bionic Systems, and Intelligent Computing.',
      location: 'Copenhagen, Denmark',
      startDate: new Date('2025-07-16'),
      status: 'published',
      isFeatured: true,
      coverImageUrl: '/uploads/seed/g2.jpg',
    },
  ]);

  console.log('[Seed] Successfully seeded redesigned SMILE Lab database.');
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
