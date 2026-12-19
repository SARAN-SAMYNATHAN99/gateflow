import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  LogIn,
  LogOut,
  RefreshCw,
  Loader2,
  Eye,
  UserPlus,
  Clock,
} from 'lucide-react';
import { visitorApi, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import VisitorDetailsModal from '../components/VisitorDetailsModal';
import { formatDateTime } from '../utils/formatters';

const ActiveVisitorsPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [checkedInVisitors, setCheckedInVisitors] = useState([]);
  const [registeredVisitors, setRegisteredVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [selectedVisitor, setSelectedVisitor] = useState(null);

  const loadVisitors = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [insideRes, pendingRes] = await Promise.all([
          visitorApi.getAll({ status: 'CHECKED_IN' }),
          visitorApi.getAll({ status: 'REGISTERED' }),
        ]);
        setCheckedInVisitors(insideRes.data.visitors || []);
        setRegisteredVisitors(pendingRes.data.visitors || []);
      } catch (err) {
        showToast({
          type: 'error',
          title: 'Failed to load active visitors',
          message: getErrorMessage(err),
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadVisitors(false);
  }, [loadVisitors]);

  const handleCheckIn = async (visitor) => {
    setActionId(visitor._id);
    try {
      const { data } = await visitorApi.checkIn(visitor._id);
      showToast({
        type: 'success',
        title: 'Visitor Checked In',
        message: `${visitor.fullName} (${visitor.visitorId}) checked in.`,
      });
      if (selectedVisitor?._id === visitor._id) {
        setSelectedVisitor(data.visitor);
      }
      await loadVisitors(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Check-in rejected',
        message: getErrorMessage(err),
      });
    } finally {
      setActionId(null);
    }
  };

  const handleCheckOut = async (visitor) => {
    setActionId(visitor._id);
    try {
      const { data } = await visitorApi.checkOut(visitor._id);
      showToast({
        type: 'success',
        title: 'Visitor Checked Out',
        message: `${visitor.fullName} (${visitor.visitorId}) checked out.`,
      });
      if (selectedVisitor?._id === visitor._id) {
        setSelectedVisitor(data.visitor);
      }
      await loadVisitors(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Check-out rejected',
        message: getErrorMessage(err),
      });
    } finally {
      setActionId(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12">
        <LoadingSpinner label="Loading active visitors..." size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {checkedInVisitors.length} Currently Inside
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            {registeredVisitors.length} Awaiting Check-In
          </span>
        </div>

        <button
          type="button"
          onClick={() => loadVisitors(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Currently Inside (CHECKED_IN) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Currently Inside Premises</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Checked-in visitors currently on site. Click Check Out when a visitor exits.
            </p>
          </div>
          <StatusBadge status="CHECKED_IN" />
        </div>

        {checkedInVisitors.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No visitors currently inside"
            description="When a registered visitor checks in, they will appear here with their check-in timestamp and checkout action."
            action={
              registeredVisitors.length === 0 && (
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="h-4 w-4" />
                  Register Visitor
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50/80">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visitor ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visitor Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Person to Meet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Check-In Time
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {checkedInVisitors.map((visitor) => {
                  const isProcessing = actionId === visitor._id;
                  return (
                    <tr key={visitor._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded">
                          {visitor.visitorId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-900">{visitor.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {visitor.company || visitor.phone}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-800">{visitor.personToMeet}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{visitor.department}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-700">
                        {formatDateTime(visitor.checkInTime)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedVisitor(visitor)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => handleCheckOut(visitor)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
                          >
                            {isProcessing ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <LogOut className="h-3.5 w-3.5" />
                            )}
                            Check Out
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pending Check-In (REGISTERED) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Awaiting Check-In</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Registered visitors ready for entry verification and check-in.
            </p>
          </div>
          <StatusBadge status="REGISTERED" />
        </div>

        {registeredVisitors.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No visitors awaiting check-in"
            description="Newly registered visitors will appear here until they are checked in."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50/80">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visitor ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Visitor Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Person to Meet
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Registered At
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {registeredVisitors.map((visitor) => {
                  const isProcessing = actionId === visitor._id;
                  return (
                    <tr key={visitor._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded">
                          {visitor.visitorId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-900">{visitor.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {visitor.company || visitor.phone}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-800">{visitor.personToMeet}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{visitor.department}</td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                        {formatDateTime(visitor.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedVisitor(visitor)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => handleCheckIn(visitor)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                          >
                            {isProcessing ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <LogIn className="h-3.5 w-3.5" />
                            )}
                            Check In
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <VisitorDetailsModal
        visitor={selectedVisitor}
        onClose={() => setSelectedVisitor(null)}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        actionLoading={Boolean(actionId)}
      />
    </div>
  );
};

export default ActiveVisitorsPage;
