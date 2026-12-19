import { useCallback, useEffect, useState } from 'react';
import { Search, Calendar, Filter, X, Eye, History } from 'lucide-react';
import { visitorApi, getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import VisitorDetailsModal from '../components/VisitorDetailsModal';
import { formatDateTime } from '../utils/formatters';

const VisitorHistoryPage = () => {
  const { showToast } = useToast();

  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('ALL');
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (date) params.date = date;
      if (status && status !== 'ALL') params.status = status;

      const { data } = await visitorApi.getAll(params);
      setVisitors(data.visitors || []);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to load visitor history',
        message: getErrorMessage(err),
      });
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, date, status, showToast]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const hasActiveFilters = Boolean(search.trim() || date || status !== 'ALL');

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setDate('');
    setStatus('ALL');
  };

  const handleCheckIn = async (visitor) => {
    setModalLoading(true);
    try {
      const { data } = await visitorApi.checkIn(visitor._id);
      setSelectedVisitor(data.visitor);
      showToast({
        type: 'success',
        title: 'Visitor Checked In',
        message: `${visitor.fullName} (${visitor.visitorId}) checked in.`,
      });
      await fetchHistory();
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
        title: 'Visitor Checked Out',
        message: `${visitor.fullName} (${visitor.visitorId}) checked out.`,
      });
      await fetchHistory();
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

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by visitor name or Visitor ID..."
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="relative lg:col-span-3">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Filter by date"
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="relative lg:col-span-2">
            <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by status"
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="ALL">All Statuses</option>
              <option value="REGISTERED">Registered</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="CHECKED_OUT">Checked Out</option>
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center justify-end">
            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={clearFilters}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-semibold text-slate-900">All Visitor Records</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {loading
                ? 'Fetching records...'
                : `${visitors.length} ${visitors.length === 1 ? 'record' : 'records'} found`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-10">
            <LoadingSpinner label="Searching visitor records..." />
          </div>
        ) : visitors.length === 0 ? (
          <EmptyState
            icon={History}
            title={hasActiveFilters ? 'No matching visitor records' : 'No visitor history yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search query, date, or status filter.'
                : 'Registered visitors will appear here once created.'
            }
            action={
              hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Clear Filters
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
                    Visitor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Host &amp; Dept
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Check-In
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Check-Out
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {visitors.map((visitor) => (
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
                      {formatDateTime(visitor.checkInTime)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-600">
                      {formatDateTime(visitor.checkOutTime)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedVisitor(visitor)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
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

export default VisitorHistoryPage;
