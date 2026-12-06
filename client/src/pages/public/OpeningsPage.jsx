import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, FileUp, Send } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('http://') || v.startsWith('https://'),
    'Must start with http:// or https://',
  )
  .optional()
  .or(z.literal(''));

const openingsFormSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(140),
  email: z.string().email('Valid email address is required'),
  phone: z
    .string()
    .min(7, 'Valid contact number is required')
    .max(30)
    .regex(/^[+\d\s\-()]{7,30}$/, 'Enter a valid phone number'),
  institution: z.string().min(2, 'Current institution / university is required').max(220),
  degree: z.string().min(2, 'Degree / qualification is required').max(120),
  semesterOrYear: z.string().min(1, 'Current semester / year is required').max(80),
  areaOfInterest: z.string().min(2, 'Please select an area of interest').max(180),
  technicalSkills: z.string().min(2, 'Please list relevant technical skills').max(1000),
  previousExperience: z.string().max(3000).optional(),
  linkedinUrl: optionalHttpUrl,
  portfolioUrl: optionalHttpUrl,
  statementOfInterest: z
    .string()
    .min(20, 'Statement of interest must be at least 20 characters')
    .max(4000),
  additionalInfo: z.string().max(2000).optional(),
  website: z.string().max(0).optional(),
});

const OPPORTUNITY_TRACKS = [
  {
    title: 'PhD Scholars (Regular & Part-Time)',
    eligibility: 'M.Tech / M.E. / M.Sc or equivalent with strong mathematical and coding background.',
    details:
      'Apply through Dhirubhai Ambani University (DAU) PhD admissions and submit your research interest via this form to schedule a conversation.',
  },
  {
    title: 'M.Tech Thesis Projects',
    eligibility: 'Current M.Tech students at DAU in ML, Data Science, ICT, or allied tracks.',
    details:
      'Year-long thesis research targeting IEEE/Elsevier/conference publications in sEMG, ECG, BCI, or Tiny Object Detection.',
  },
  {
    title: 'B.Tech Semester / Honours Projects',
    eligibility: 'DAU 3rd/4th year undergraduates with solid Python & ML fundamentals.',
    details:
      'Hands-on biomedical signal processing, deep learning, and embedded wearable prototyping.',
  },
  {
    title: 'Research Internships (Summer / Winter)',
    eligibility: 'Motivated UG/PG students from recognized engineering & science institutions.',
    details:
      'Focused 8–24 week research sprints working directly on curated datasets, architectures, and benchmarks.',
  },
];

export function OpeningsPage() {
  const { bootstrap } = useBootstrap();
  const { notify } = useToast();
  const [cvFile, setCvFile] = useState(null);
  const [cvError, setCvError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const opening = bootstrap?.settings?.openingBanner;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(openingsFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      institution: '',
      degree: 'B.Tech',
      semesterOrYear: '',
      areaOfInterest: 'Human Activity Recognition (HAR)',
      technicalSkills: '',
      previousExperience: '',
      linkedinUrl: '',
      portfolioUrl: '',
      statementOfInterest: '',
      additionalInfo: '',
      website: '',
    },
  });

  const handleCvChange = (e) => {
    const file = e.target.files?.[0];
    setCvError('');
    if (!file) {
      setCvFile(null);
      return;
    }
    if (file.type !== 'application/pdf') {
      setCvError('Only PDF files (.pdf) are accepted for Resume / CV.');
      setCvFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCvError('CV file size must be 5 MB or less.');
      setCvFile(null);
      return;
    }
    setCvFile(file);
  };

  const onSubmit = async (values) => {
    if (!cvFile) {
      setCvError('Please attach your Resume / CV in PDF format.');
      return;
    }

    try {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (v !== undefined && v !== null) fd.append(k, String(v));
      });
      fd.append('cv', cvFile);

      await publicApi.submitApplication(fd);
      setSubmitted(true);
      setCvFile(null);
      reset();
      notify('Application submitted successfully!', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageMeta
        title="Openings"
        description="Current research openings for PhD, M.Tech, B.Tech projects, and Research Internships at SMILE Lab, DAU Gandhinagar."
      />
      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Join Our Laboratory
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            Openings &amp; Recruitment
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            We welcome motivated scholars and students interested in biomedical signal processing,
            ECG and medical imaging, brain-computer interfaces, human activity recognition, and explainable health AI.
          </p>
        </div>
      </section>

      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 space-y-12">
        {/* Active PhD Call (KDM Lab structured callout) */}
        {opening?.isActive && (
          <article className="border-t-2 border-t-[var(--smile-green)] border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--smile-line)]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
                  {opening.badge || 'Current opening'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--smile-heading)] mt-1">
                  {opening.title}
                </h2>
                <p className="text-sm text-[var(--smile-soft)] mt-1">{opening.subtitle}</p>
              </div>
              <div className="border border-[var(--smile-line)] bg-[var(--smile-bg)] px-5 py-3 text-left sm:text-right">
                <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--smile-muted)]">
                  Application Deadline
                </span>
                <b className="font-display text-lg text-[var(--smile-heading)]">{opening.deadlineText}</b>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              <div className="lg:col-span-8">
                <p className="text-sm sm:text-base text-[var(--smile-ink)] leading-relaxed mb-4">
                  {opening.description}
                </p>
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--smile-heading)] mb-2">
                  Focus Areas
                </h3>
                <ul className="list-disc pl-5 text-sm space-y-1 text-[var(--smile-soft)]">
                  {(opening.researchAreas || []).map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>

              <dl className="lg:col-span-4 divide-y divide-[var(--smile-line)] border-t border-b border-[var(--smile-line)] text-sm self-start">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--smile-muted)]">Positions</dt>
                  <dd className="font-semibold text-[var(--smile-heading)] text-right">{opening.positions}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--smile-muted)]">Faculty Mentor</dt>
                  <dd className="font-semibold text-[var(--smile-heading)] text-right">{opening.mentor}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--smile-muted)]">Fellowship / Stipend</dt>
                  <dd className="font-semibold text-[var(--smile-heading)] text-right">{opening.stipend}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-5 mt-6 pt-5 border-t border-[var(--smile-line)] text-sm font-semibold">
              {opening.applyUrl && (
                <a
                  href={opening.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--smile-green-text)] hover:underline underline-offset-4"
                >
                  University Admissions Portal ↗
                </a>
              )}
              {opening.facultyProfileUrl && (
                <a
                  href={opening.facultyProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--smile-heading)] hover:underline underline-offset-4"
                >
                  Dr. Ankit Vijayvargiya Official Profile ↗
                </a>
              )}
            </div>
          </article>
        )}

        {/* Recruitment Tracks & Requirements */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--smile-green-text)]">
            Opportunities
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--smile-heading)] mt-1 mb-6">
            Research Tracks &amp; Eligibility
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 border-t border-b border-[var(--smile-line)] py-8">
            {OPPORTUNITY_TRACKS.map((track) => (
              <div key={track.title} className="space-y-2">
                <h3 className="font-display font-bold text-lg text-[var(--smile-heading)]">
                  {track.title}
                </h3>
                <p className="text-xs font-semibold text-[var(--smile-green-text)]">
                  Eligibility: {track.eligibility}
                </p>
                <p className="text-sm text-[var(--smile-soft)] leading-relaxed">
                  {track.details}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--smile-heading)] mb-2">
                Expected Technical Skills
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-[var(--smile-soft)]">
                <li>Proficiency in Python and scientific libraries (NumPy, SciPy, scikit-learn)</li>
                <li>Deep learning frameworks (PyTorch or TensorFlow)</li>
                <li>Signal processing / time-series or computer vision fundamentals</li>
                <li>Strong reading, mathematical reasoning, and reproducible coding habits</li>
              </ul>
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[var(--smile-heading)] mb-2">
                How to Apply (2-Step Process)
              </h3>
              <ol className="list-decimal pl-5 space-y-1 text-[var(--smile-soft)]">
                <li>
                  <strong className="text-[var(--smile-heading)]">Step 1:</strong> Complete the SMILE Lab application form below with your background, research interest, and PDF CV.
                </li>
                <li>
                  <strong className="text-[var(--smile-heading)]">Step 2:</strong> Shortlisted candidates will be contacted via email for an academic discussion with Dr. Ankit Vijayvargiya.
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Complete 14-Field Application Form */}
        <div
          id="apply-form"
          className="border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 sm:p-8"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--smile-heading)] mb-2">
            Lab Application Form
          </h2>
          <p className="text-sm text-[var(--smile-soft)] mb-6">
            Fields marked with <span className="text-rose-500 font-bold">*</span> are mandatory. Uploaded CVs are stored securely and accessible only to authorized lab administrators.
          </p>

          {submitted && (
            <div className="mb-6 border border-[var(--smile-green)] bg-[var(--smile-bg)] text-[var(--smile-ink)] p-4 flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 text-[var(--smile-green-text)] shrink-0 mt-0.5" />
              <div>
                <strong>Application Submitted!</strong> Thank you for applying to SMILE Lab. Our team will review your application and CV.
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="hidden" aria-hidden="true">
              <input type="text" tabIndex={-1} {...register('website')} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-semibold mb-1">
                  1. Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  {...register('fullName')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="Your full name"
                />
                {errors.fullName && (
                  <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-1">
                  2. Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="you@university.edu"
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold mb-1">
                  3. Contact Number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="phone"
                  type="tel"
                  {...register('phone')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="+91 9876543210"
                />
                {errors.phone && (
                  <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="institution" className="block text-sm font-semibold mb-1">
                  4. Current Institution / University <span className="text-rose-600">*</span>
                </label>
                <input
                  id="institution"
                  type="text"
                  {...register('institution')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="e.g. Dhirubhai Ambani University"
                />
                {errors.institution && (
                  <p className="text-xs text-rose-600 mt-1">{errors.institution.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="degree" className="block text-sm font-semibold mb-1">
                  5. Current Degree / Qualification <span className="text-rose-600">*</span>
                </label>
                <select
                  id="degree"
                  {...register('degree')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                >
                  <option value="B.Tech">B.Tech / B.E.</option>
                  <option value="M.Tech">M.Tech / M.E.</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="PhD">PhD Applicant / Scholar</option>
                  <option value="Other">Other</option>
                </select>
                {errors.degree && (
                  <p className="text-xs text-rose-600 mt-1">{errors.degree.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="semesterOrYear" className="block text-sm font-semibold mb-1">
                  6. Current Semester / Year <span className="text-rose-600">*</span>
                </label>
                <input
                  id="semesterOrYear"
                  type="text"
                  {...register('semesterOrYear')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="e.g. Sem 6 / 2nd Year / Graduated"
                />
                {errors.semesterOrYear && (
                  <p className="text-xs text-rose-600 mt-1">{errors.semesterOrYear.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="areaOfInterest" className="block text-sm font-semibold mb-1">
                  7. Area of Interest <span className="text-rose-600">*</span>
                </label>
                <select
                  id="areaOfInterest"
                  {...register('areaOfInterest')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                >
                  <option value="Human Activity Recognition (HAR)">
                    Human Activity Recognition (HAR)
                  </option>
                  <option value="ECG and Biomedical Signal Processing">
                    ECG and Biomedical Signal Processing
                  </option>
                  <option value="Brain-Computer Interface (BCI)">
                    Brain-Computer Interface (BCI)
                  </option>
                  <option value="Tiny Object Detection">Tiny Object Detection</option>
                  <option value="Neural Rehabilitation & Gait Analysis">
                    Neural Rehabilitation &amp; Gait Analysis
                  </option>
                  <option value="Medical Imaging & Explainable Health AI">
                    Medical Imaging &amp; Explainable Health AI
                  </option>
                </select>
                {errors.areaOfInterest && (
                  <p className="text-xs text-rose-600 mt-1">{errors.areaOfInterest.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="technicalSkills" className="block text-sm font-semibold mb-1">
                  8. Relevant Technical Skills <span className="text-rose-600">*</span>
                </label>
                <input
                  id="technicalSkills"
                  type="text"
                  {...register('technicalSkills')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="e.g. Python, PyTorch, Signal Processing, OpenCV"
                />
                {errors.technicalSkills && (
                  <p className="text-xs text-rose-600 mt-1">{errors.technicalSkills.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="previousExperience" className="block text-sm font-semibold mb-1">
                9. Previous Research / Project Experience
              </label>
              <textarea
                id="previousExperience"
                rows={3}
                {...register('previousExperience')}
                className="w-full p-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                placeholder="Briefly describe relevant research projects, papers, or internships..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="linkedinUrl" className="block text-sm font-semibold mb-1">
                  10. LinkedIn Profile URL
                </label>
                <input
                  id="linkedinUrl"
                  type="url"
                  {...register('linkedinUrl')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="https://www.linkedin.com/in/..."
                />
                {errors.linkedinUrl && (
                  <p className="text-xs text-rose-600 mt-1">{errors.linkedinUrl.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="portfolioUrl" className="block text-sm font-semibold mb-1">
                  11. GitHub / Portfolio URL
                </label>
                <input
                  id="portfolioUrl"
                  type="url"
                  {...register('portfolioUrl')}
                  className="w-full min-h-[42px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="https://github.com/..."
                />
                {errors.portfolioUrl && (
                  <p className="text-xs text-rose-600 mt-1">{errors.portfolioUrl.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="statementOfInterest" className="block text-sm font-semibold mb-1">
                12. Short Statement of Interest <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="statementOfInterest"
                rows={4}
                {...register('statementOfInterest')}
                className="w-full p-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                placeholder="Why do you want to join SMILE Lab and which problem excites you most?"
              />
              {errors.statementOfInterest && (
                <p className="text-xs text-rose-600 mt-1">{errors.statementOfInterest.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                <label htmlFor="cvUpload" className="block text-sm font-semibold mb-1">
                  13. Resume / CV Upload (PDF, max 5 MB) <span className="text-rose-600">*</span>
                </label>
                <label
                  htmlFor="cvUpload"
                  className="flex items-center gap-3 min-h-[46px] px-4 rounded-lg border border-dashed border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm cursor-pointer hover:border-[var(--smile-green)]"
                >
                  <FileUp className="w-4 h-4 text-[var(--smile-green)] shrink-0" />
                  <span className="truncate">
                    {cvFile ? `${cvFile.name} (${Math.round(cvFile.size / 1024)} KB)` : 'Choose PDF file...'}
                  </span>
                </label>
                <input
                  id="cvUpload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleCvChange}
                  className="hidden"
                />
                {cvError && <p className="text-xs text-rose-600 mt-1">{cvError}</p>}
              </div>

              <div>
                <label htmlFor="additionalInfo" className="block text-sm font-semibold mb-1">
                  14. Additional Information
                </label>
                <input
                  id="additionalInfo"
                  type="text"
                  {...register('additionalInfo')}
                  className="w-full min-h-[46px] px-3.5 rounded-lg border border-[var(--smile-line)] bg-[var(--smile-bg)] text-sm"
                  placeholder="Availability, GATE/NET status, or notes..."
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 rounded-lg bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
