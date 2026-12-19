import {
  X,
  User,
  Phone,
  Mail,
  Building2,
  UserCheck,
  Briefcase,
  FileText,
  Clock,
  LogIn,
  LogOut,
  Loader2,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDateTime } from '../utils/formatters';

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-b-0">
    <div className="mt-0.5 rounded-lg bg-slate-100 p-1.5 text-slate-500">
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className="text-sm font-medium text-slate-900 mt-0.5 break-words">{value || '—'}</p>
    </div>
  </div>
);

const VisitorDetailsModal = ({
  visitor,
  onClose,
  onCheckIn,
  onCheckOut,
  actionLoading = false,
}) => {
  if (!visitor) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
                {visitor.visitorId}
              </span>
              <StatusBadge status={visitor.status} />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 mt-1.5">{visitor.fullName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-4 max-h-[65vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
            <DetailRow icon={Phone} label="Phone Number" value={visitor.phone} />
            <DetailRow icon={Mail} label="Email Address" value={visitor.email} />
            <DetailRow icon={Building2} label="Company" value={visitor.company || 'Independent'} />
            <DetailRow icon={UserCheck} label="Person to Meet" value={visitor.personToMeet} />
            <DetailRow icon={Briefcase} label="Department" value={visitor.department} />
            <DetailRow
              icon={User}
              label="Registered By"
              value={visitor.registeredBy?.name || visitor.registeredBy?.email || 'Admin'}
            />
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100">
            <DetailRow icon={FileText} label="Purpose of Visit" value={visitor.purpose} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 pt-3 border-t border-slate-100">
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/70">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Registered
                </p>
                <p className="text-xs font-medium text-slate-800 mt-1">
                  {formatDateTime(visitor.createdAt)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/70">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <LogIn className="h-3 w-3" /> Check-In
                </p>
                <p className="text-xs font-medium text-slate-800 mt-1">
                  {formatDateTime(visitor.checkInTime)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 border border-slate-200/70">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <LogOut className="h-3 w-3" /> Check-Out
                </p>
                <p className="text-xs font-medium text-slate-800 mt-1">
                  {formatDateTime(visitor.checkOutTime)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 bg-slate-50/70">
          {visitor.status === 'REGISTERED' && onCheckIn && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => onCheckIn(visitor)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              Check In Visitor
            </button>
          )}
          {visitor.status === 'CHECKED_IN' && onCheckOut && (
            <button
              type="button"
              disabled={actionLoading}
              onClick={() => onCheckOut(visitor)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50 transition-colors"
            >
              {actionLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Check Out Visitor
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default VisitorDetailsModal;
