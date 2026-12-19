import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  LogOut,
  RefreshCw,
  ArrowRight,
  Eye,
  Clock,
  UserPlus,
} from 'lucide-react';
import { dashboardApi, visitorApi, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import VisitorDetailsModal from '../components/VisitorDetailsModal';
import { formatDateTime } from '../utils/formatters';

const StatCard = ({ title, value, subtitle, icon: Icon, accent }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className={`rounded-xl p-2.5 ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

const DashboardPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [stats, setStats] = useState({
    totalVisitorsToday: 0,
    currentlyInside: 0,
    checkedOutToday: 0,
    pendingCheckIn: 0,
  });
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const loadDashboard = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const [statsRes, recentRes] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getRecent(),
        ]);
        setStats(statsRes.data);
        setRecentVisitors(recentRes.data.visitors || []);
      } catch (err) {
        showToast({
          type: 'error',
          title: 'Failed to load dashboard',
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
    loadDashboard(false);
  }, [loadDashboard]);

  const handleCheckIn = async (visitor) => {
    setModalLoading(true);
    try {
      const { data } = await visitorApi.checkIn(visitor._id);
      setSelectedVisitor(data.visitor);
      showToast({
        type: 'success',
        title: 'Checked in',
        message: `${visitor.fullName} (${visitor.visitorId}) is now checked in.`,
      });
      await loadDashboard(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Check-in failed',
        message: getErrorMessage(err),
      });
    } finally {
      setModalLoading(false);
    }
  };

  const handleCheckOut = async (visitor) => {
    setModalLoading(true);
    try {
      const { data } = await visitorApi.checkOut(visitor._id);
      setSelectedVisitor(data.visitor);
      showToast({
        type: 'success',
        title: 'Checked out',
        message: `${visitor.fullName} (${visitor.visitorId}) has been checked out.`,
      });
      await loadDashboard(true);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Check-out failed',
        message: getErrorMessage(err),
      });
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12">
        <LoadingSpinner label="Loading dashboard metrics..." size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Today&apos;s Premise Overview</h2>
          <p className="text-sm text-slate-500">
            Live statistics synced directly from visitor logs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Visitors Today"
          value={stats.totalVisitorsToday}
          subtitle={`${stats.pendingCheckIn} awaiting check-in`}
          icon={Users}
          accent="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Currently Inside"
          value={stats.currentlyInside}
          subtitle="Active visitors on premises"
          icon={UserCheck}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Checked Out Today"
          value={stats.checkedOutToday}
          subtitle="Completed visits today"
          icon={LogOut}
          accent="bg-slate-100 text-slate-700"
        />
      </div>

      {/* Recent 5 Visitors */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recent Visitors</h3>
            <p className="text-xs text-slate-500 mt-0.5">Five most recently registered visitors</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {recentVisitors.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No visitors recorded yet"
            description="Register your first visitor to see live dashboard activity and status updates."
            action={
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                <UserPlus className="h-4 w-4" />
                Register Visitor
              </button>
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
                    Visitor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Host &amp; Dept
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Registered At
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {recentVisitors.map((visitor) => (
                  <tr key={visitor._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="whitespace-nowrap px-6 py-3.5">
                      <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded">
                        {visitor.visitorId}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm font-medium text-slate-900">{visitor.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {visitor.company ? `${visitor.company} • ` : ''}
                        {visitor.phone}
                      </p>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm text-slate-900">{visitor.personToMeet}</p>
                      <p className="text-xs text-slate-500">{visitor.department}</p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">
                      <StatusBadge status={visitor.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-600">
                      {formatDateTime(visitor.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedVisitor(visitor)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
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
        actionLoading={modalLoading}
      />
    </div>
  );
};

export default DashboardPage;
