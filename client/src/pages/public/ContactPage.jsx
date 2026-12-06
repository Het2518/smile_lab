import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { PageMeta } from '../../components/PageMeta.jsx';
import { useBootstrap } from '../../context/BootstrapContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../services/api.js';
import { publicApi } from '../../services/endpoints.js';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name').max(120),
  email: z.string().email('Please enter a valid email address'),
  affiliation: z.string().max(180).optional(),
  inquiryType: z.enum(['general', 'phd_mtech', 'collaboration', 'industry', 'media']),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(200),
  message: z.string().min(10, 'Message must be at least 10 characters').max(4000),
  website: z.string().max(0).optional(),
});

export function ContactPage() {
  const { bootstrap } = useBootstrap();
  const { notify } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const contact = bootstrap?.settings?.contact || {};
  const opening = bootstrap?.settings?.openingBanner;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      affiliation: '',
      inquiryType: 'general',
      subject: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await publicApi.submitContact(values);
      setSubmitted(true);
      reset();
      notify('Inquiry sent successfully. Thank you for contacting SMILE Lab.', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <PageMeta
        title="Contact & Collaboration"
        description="Contact SMILE Lab at Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar, Gujarat, India."
      />

      <section className="border-b border-[var(--smile-line)] bg-[var(--smile-bg)]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 lg:py-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--smile-green-text)]">
            Get in Touch
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[var(--smile-heading)]">
            Contact &amp; Collaboration
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[var(--smile-soft)] max-w-3xl leading-relaxed">
            {contact.collaborationIntro ||
              'Connect with SMILE Lab for PhD/M.Tech admissions, research collaborations, or clinical partnerships.'}
          </p>
        </div>
      </section>

      <section className="bg-[var(--smile-bg)] py-12">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          {/* Clean 3-column academic contact details (no bulky icon cards) */}
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-b border-[var(--smile-line)] py-7">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--smile-muted)]">
                Official Email
              </dt>
              <dd className="mt-1.5">
                <a
                  href={`mailto:${contact.email || 'ankit_vijayvargiya@dau.ac.in'}`}
                  className="font-semibold text-base text-[var(--smile-green-text)] hover:underline break-all"
                >
                  {contact.email || 'ankit_vijayvargiya@dau.ac.in'}
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--smile-muted)]">
                Office Phone
              </dt>
              <dd className="mt-1.5">
                <a
                  href={`tel:${contact.phone || '079-68261628'}`}
                  className="font-semibold text-base text-[var(--smile-heading)] hover:underline"
                >
                  {contact.phone || '079-68261628'}
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--smile-muted)]">
                Institutional Address
              </dt>
              <dd className="mt-1.5 text-sm text-[var(--smile-soft)] leading-relaxed">
                {contact.address ||
                  '#4205, Faculty Block 4, Dhirubhai Ambani University, near Indroda Circle, Gandhinagar, Gujarat 382007, India'}
              </dd>
            </div>
          </dl>

          <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 items-start" id="join">
            <div className="border border-[var(--smile-line)] bg-[var(--smile-surface)] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[var(--smile-heading)] mb-1">
                Send an Inquiry
              </h2>
              <p className="text-sm text-[var(--smile-soft)] mb-6">
                Messages are stored securely and reviewed by the SMILE Lab team.
              </p>

              {submitted && (
                <div className="mb-6 border border-[var(--smile-green)] bg-[var(--smile-bg)] text-[var(--smile-ink)] p-4 flex items-start gap-3 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[var(--smile-green-text)] shrink-0 mt-0.5" />
                  <div>
                    <strong>Message received!</strong> Thank you for reaching out to SMILE Lab.
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" type="text" tabIndex={-1} {...register('website')} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold mb-1">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      type="text"
                      {...register('name')}
                      className="w-full min-h-[44px] px-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                      placeholder="Your name"
                    />
                    {errors.name && (
                      <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold mb-1">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      className="w-full min-h-[44px] px-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                      placeholder="you@institution.edu"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="affiliation" className="block text-sm font-semibold mb-1">
                      Institution / Organization
                    </label>
                    <input
                      id="affiliation"
                      type="text"
                      {...register('affiliation')}
                      className="w-full min-h-[44px] px-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                      placeholder="University, Hospital, or Company"
                    />
                  </div>

                  <div>
                    <label htmlFor="inquiryType" className="block text-sm font-semibold mb-1">
                      Inquiry Type
                    </label>
                    <select
                      id="inquiryType"
                      {...register('inquiryType')}
                      className="w-full min-h-[44px] px-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="phd_mtech">PhD / M.Tech / Research Internship</option>
                      <option value="collaboration">Academic / Clinical Collaboration</option>
                      <option value="industry">Industry / R&amp;D Partnership</option>
                      <option value="media">Media / Speaking</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-semibold mb-1">
                    Subject *
                  </label>
                  <input
                    id="subject"
                    type="text"
                    {...register('subject')}
                    className="w-full min-h-[44px] px-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                    placeholder="Brief topic of inquiry"
                  />
                  {errors.subject && (
                    <p className="text-xs text-rose-500 mt-1">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold mb-1">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    {...register('message')}
                    className="w-full p-3.5 border border-[var(--smile-line)] bg-[var(--smile-bg)] text-[var(--smile-ink)] text-sm"
                    placeholder="Share your research interests, background, or collaboration proposal..."
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-500 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 bg-[var(--smile-green)] text-white font-semibold text-sm hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            </div>

            <div className="space-y-6">
              <div className="border border-[var(--smile-line)] overflow-hidden bg-[var(--smile-surface)]">
                <iframe
                  title="Dhirubhai Ambani University (DAU) Gandhinagar Location"
                  src={
                    contact.mapEmbedUrl ||
                    'https://www.google.com/maps?q=Dhirubhai+Ambani+Institute+of+Information+and+Communication+Technology+Gandhinagar&output=embed'
                  }
                  className="w-full h-80 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {opening?.isActive && (
                <div className="bg-[#0b2a5e] text-white p-6 border-t-2 border-t-[var(--smile-green)]">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9be06a]">
                    {opening.badge}
                  </span>
                  <h3 className="font-display text-xl font-bold mt-1">{opening.title}</h3>
                  <p className="text-sm text-[#d4ddf5] mt-2 leading-relaxed">{opening.description}</p>
                  <p className="text-xs text-[#9be06a] mt-3 font-semibold">
                    Deadline: {opening.deadlineText} · Stipend: {opening.stipend}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
