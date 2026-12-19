import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserPlus,
  CheckCircle2,
  Copy,
  Check,
  LogIn,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { visitorApi, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

const INITIAL_FORM = {
  fullName: '',
  phone: '',
  email: '',
  company: '',
  personToMeet: '',
  department: '',
  purpose: '',
};

const DEPARTMENT_SUGGESTIONS = [
  'Engineering',
  'Human Resources',
  'Sales & Marketing',
  'Finance',
  'Operations',
  'Product',
  'Executive',
  'Administration',
];

const RegisterVisitorPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdVisitor, setCreatedVisitor] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { fullName, phone, email, personToMeet, department, purpose } = formData;
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !personToMeet.trim() ||
      !department.trim() ||
      !purpose.trim()
    ) {
      setError('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await visitorApi.create(formData);
      setCreatedVisitor(data.visitor);
      setFormData(INITIAL_FORM);
      showToast({
        type: 'success',
        title: 'Visitor Registered',
        message: `Pass ID ${data.visitor.visitorId} generated for ${data.visitor.fullName}.`,
      });
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to register visitor.');
      setError(msg);
      showToast({
        type: 'error',
        title: 'Registration failed',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickCheckIn = async () => {
    if (!createdVisitor) return;
    setCheckingIn(true);
    try {
      const { data } = await visitorApi.checkIn(createdVisitor._id);
      setCreatedVisitor(data.visitor);
      showToast({
        type: 'success',
        title: 'Visitor Checked In',
        message: `${data.visitor.fullName} (${data.visitor.visitorId}) is now inside.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Check-in failed',
        message: getErrorMessage(err),
      });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCopyId = async () => {
    if (!createdVisitor?.visitorId) return;
    try {
      await navigator.clipboard.writeText(createdVisitor.visitorId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({
        type: 'info',
        title: 'Copy Visitor ID',
        message: createdVisitor.visitorId,
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {createdVisitor && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-emerald-950">
                    Visitor Registered Successfully
                  </h3>
                  <StatusBadge status={createdVisitor.status} />
                </div>
                <p className="text-sm text-emerald-800 mt-1">
                  <span className="font-medium">{createdVisitor.fullName}</span> has been issued
                  Visitor ID{' '}
                  <span className="inline-flex items-center gap-1 font-mono font-semibold bg-white px-2 py-0.5 rounded border border-emerald-200 text-emerald-900">
                    {createdVisitor.visitorId}
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="text-emerald-600 hover:text-emerald-800"
                      title="Copy Visitor ID"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {createdVisitor.status === 'REGISTERED' && (
                <button
                  type="button"
                  disabled={checkingIn}
                  onClick={handleQuickCheckIn}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                >
                  {checkingIn ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogIn className="h-3.5 w-3.5" />
                  )}
                  Check In Now
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/active')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
              >
                Active Visitors
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">New Visitor Registration</h2>
              <p className="text-xs text-slate-500">
                A unique Visitor ID is automatically generated upon submission.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. Sarah Jenkins"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. +1 555 014 8920"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="sarah@acme.com"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1.5">
                Company / Organization
              </label>
              <input
                id="company"
                name="company"
                type="text"
                value={formData.company}
                onChange={handleChange}
                placeholder="e.g. Acme Corp"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="personToMeet"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Person to Meet <span className="text-rose-500">*</span>
              </label>
              <input
                id="personToMeet"
                name="personToMeet"
                type="text"
                required
                value={formData.personToMeet}
                onChange={handleChange}
                placeholder="e.g. David Chen"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="department"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Department <span className="text-rose-500">*</span>
              </label>
              <input
                id="department"
                name="department"
                type="text"
                list="department-options"
                required
                value={formData.department}
                onChange={handleChange}
                placeholder="e.g. Engineering"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              <datalist id="department-options">
                {DEPARTMENT_SUGGESTIONS.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label htmlFor="purpose" className="block text-sm font-medium text-slate-700 mb-1.5">
              Purpose of Visit <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="purpose"
              name="purpose"
              rows={3}
              required
              value={formData.purpose}
              onChange={handleChange}
              placeholder="Briefly describe the reason for the visit (e.g., Q4 vendor onboarding meeting)"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setFormData(INITIAL_FORM);
                setError('');
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset Form
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Register Visitor
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterVisitorPage;
