import { Mail, MapPin, Send } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Alert } from '../../components/ui/Alert.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { TEMP_JOURNAL_META } from '../../data/tempJournalData.js';
import { useDocumentMeta } from '../../hooks/useDocumentMeta.js';
import { submitContactEnquiry } from '../../services/public.api.js';

export const ContactPage = () => {
  useDocumentMeta({
    title: 'Contact Us',
    description: 'Send an enquiry to the Editorial Office for submission, review, or policy questions.',
  });

  const [submitState, setSubmitState] = useState({
    submitting: false,
    successRef: null,
    error: null,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      category: 'general',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values) => {
    setSubmitState({ submitting: true, successRef: null, error: null });
    try {
      const response = await submitContactEnquiry(values);
      setSubmitState({
        submitting: false,
        successRef: response.data?.referenceCode || 'Submitted',
        error: null,
      });
      reset();
    } catch (err) {
      const apiDetails = err.response?.data?.details?.[0]?.message;
      const message =
        apiDetails ||
        err.response?.data?.message ||
        'Unable to submit enquiry. Ensure the backend server and database are connected.';
      setSubmitState({ submitting: false, successRef: null, error: message });
    }
  };

  return (
    <div>
      <PageHeader
        title="Contact the Editorial Office"
        eyebrow="Enquiries & Support"
        subtitle="Reach out regarding manuscript submissions, peer review, permissions, or technical support."
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4">
            <Card padding="p-5">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-navy-800" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-base font-bold text-navy-900">Editorial Email</h2>
                  <p className="mt-1 text-sm text-slate-600">{TEMP_JOURNAL_META.editorialEmail}</p>
                </div>
              </div>
            </Card>

            <Card padding="p-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-teal-700" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-base font-bold text-navy-900">
                    Publisher &amp; Office
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{TEMP_JOURNAL_META.publisherName}</p>
                  <p className="mt-1 text-xs text-slate-500">{TEMP_JOURNAL_META.officeAddress}</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card>
              <h2 className="font-serif text-xl font-bold text-navy-900">Send an Enquiry</h2>
              <p className="mt-1 text-sm text-slate-600">
                All enquiries are logged with a reference code for editorial follow-up.
              </p>

              {submitState.successRef && (
                <Alert variant="success" title="Enquiry Recorded" className="mt-4">
                  Thank you. Your enquiry has been received with reference code{' '}
                  <strong className="font-mono">{submitState.successRef}</strong>.
                </Alert>
              )}

              {submitState.error && (
                <Alert variant="error" title="Submission Failed" className="mt-4">
                  {submitState.error}
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="contact-name"
                    label="Full Name"
                    placeholder="Dr. Jane Researcher"
                    error={errors.name?.message}
                    {...register('name', {
                      required: 'Full name is required.',
                      minLength: { value: 2, message: 'Name must be at least 2 characters.' },
                    })}
                  />

                  <Input
                    id="contact-email"
                    type="email"
                    label="Email Address"
                    placeholder="researcher@university.edu"
                    error={errors.email?.message}
                    {...register('email', {
                      required: 'Email address is required.',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Please enter a valid email address.',
                      },
                    })}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-category"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Enquiry Category
                    </label>
                    <select
                      id="contact-category"
                      className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700"
                      {...register('category')}
                    >
                      <option value="general">General Enquiry</option>
                      <option value="submission">Manuscript Submission</option>
                      <option value="editorial">Editorial &amp; Peer Review</option>
                      <option value="permissions">Permissions &amp; Copyright</option>
                      <option value="technical">Technical Support</option>
                    </select>
                  </div>

                  <Input
                    id="contact-subject"
                    label="Subject"
                    placeholder="Question regarding submission format"
                    error={errors.subject?.message}
                    {...register('subject', {
                      required: 'Subject is required.',
                      minLength: { value: 3, message: 'Subject must be at least 3 characters.' },
                    })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Write your enquiry details..."
                    aria-invalid={Boolean(errors.message)}
                    className={`block w-full rounded-md border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700 ${
                      errors.message ? 'border-red-500' : 'border-slate-300'
                    }`}
                    {...register('message', {
                      required: 'Message is required.',
                      minLength: {
                        value: 10,
                        message: 'Please provide at least 10 characters.',
                      },
                    })}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" disabled={submitState.submitting}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitState.submitting ? 'Submitting...' : 'Submit Enquiry'}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
