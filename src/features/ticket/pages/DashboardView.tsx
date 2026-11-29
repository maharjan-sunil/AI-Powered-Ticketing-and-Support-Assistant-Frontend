import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import TicketSearch, {
  type StatusFilter,
} from '../components/TicketSearch';
import TicketForm from '../components/TicketForm';
import { DisplayTicket, StatCardProps } from '../type';

import { useTicketsQuery, useDeleteTicketMutation } from '../hooks/useTicketsQuery';
import Pagination from '../../../components/layout/PaginationLayout';
import TicketStatus from '../components/TicketStatus';


export default function DashboardView() {

  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
        setDebouncedQuery(query);
    }, 400);

    return () => clearTimeout(timer);
}, [query]);

  const navigate = useNavigate();

  // 1. Add page state
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('All');

  // 2. Pass dynamic `page` and destructure `data` + `isPlaceholderData`
  const {
    data,
    isPending,
    isPlaceholderData,
    error,
  } = useTicketsQuery({ page, pageSize, search: debouncedQuery, status });

  const tickets = data?.tickets.items ?? [];
  const totalPages = data?.tickets.totalPages ?? 1;
  const totalCount = data?.tickets.totalCount ?? 0;

  //3. Reset to page 1 when filters change
  const handleStatusChange = (newStatus: StatusFilter) => {
    setStatus(newStatus);
    setPage(1);
  };

  const handleQueryChange = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };

  // const formInputRef = useRef<HTMLInputElement | null>(null);

  const deleteTicketMutation = useDeleteTicketMutation();
  const ticketStats = useMemo(
    () => ({
      total: data?.ticketStatusCounts.totalTicketCount,
      open: data?.ticketStatusCounts.openTicketCount,
      inProgress: data?.ticketStatusCounts.inProgressTicketCount,
      resolved: data?.ticketStatusCounts.resolvedTicketCount,
      closed: data?.ticketStatusCounts.closedTicketCount,
    }),
    [tickets]
  );

  const ticketCounts = useMemo(
    () => ({
      All: data?.ticketStatusCounts.totalTicketCount ?? 0,
      Open: data?.ticketStatusCounts.openTicketCount ?? 0,
      InProgress: data?.ticketStatusCounts.inProgressTicketCount ?? 0,
      Resolved: data?.ticketStatusCounts.resolvedTicketCount ?? 0,
      Closed: data?.ticketStatusCounts.closedTicketCount ?? 0,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const item = ticket as unknown as DisplayTicket;

      const matchesStatus =
        status === 'All' || item.status === status;

      const userText =
        typeof item.user === 'string'
          ? item.user
          : `${item.user?.name ?? ''} ${item.user?.email ?? ''}`;

      const categoryText =
        typeof item.category === 'string'
          ? item.category
          : item.category?.name ?? '';

      const searchableText = [
        item.id,
        item.description,
        userText,
        item.status,
        item.priority,
        categoryText,
      ]
        .join(' ')
        .toLowerCase();

      return (
        matchesStatus &&
        (!searchTerm || searchableText.includes(searchTerm))
      );
    });
  }, [tickets, query, status]);

  const deleteTicket = (ticketId: string) => {
    const confirmation = window.prompt(
      "Are you sure you want to delete this ticket? Type 'DELETE' to confirm."
    );
    if (confirmation !== 'DELETE') {
      return;
    }
    deleteTicketMutation.mutate(ticketId);
  }

  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-500">
        Loading support tickets...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
      >
        Unable to load tickets: {error.message}
      </div>
    );
  }

  return (
    <main className="space-y-5">
      {/* Page header */}
      {/* <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Overview of your support tickets and system activity
        </p>
      </header> */}

      <TicketForm />


      {/* Search and status filters */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        {/* Search + filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:col-span-5">
          <TicketSearch
            query={query}
            onQueryChange={handleQueryChange}
            status={status}
            onStatusChange={handleStatusChange}
            counts={ticketCounts}
          />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <StatCard
            title="Total Tickets"
            count={ticketStats.total ?? 0}
            icon="▤"
            iconStyle="bg-blue-100 text-blue-600"
            cardStyle="border-blue-100"
          />

          <StatCard
            title="Open Tickets"
            count={ticketStats.open ?? 0}
            icon="▰"
            iconStyle="bg-emerald-100 text-emerald-600"
            cardStyle="border-emerald-100"
          />

          <StatCard
            title="In Progress"
            count={ticketStats.inProgress ?? 0}
            icon="◔" // Other clean text icon options: "↻", "◷", "⏳"
            iconStyle="bg-emerald-100 text-emerald-600"
            cardStyle="border-emerald-100"
          />

          <StatCard
            title="Closed"
            count={ticketStats.closed ?? 0}
            icon="✕" // Other clean text icon options: "⊘", "■", "🔒"
            iconStyle="bg-emerald-100 text-emerald-600"
            cardStyle="border-emerald-100"
          />

          <StatCard
            title="Resolved Tickets"
            count={ticketStats.resolved ?? 0}
            icon="✓"
            iconStyle="bg-violet-100 text-violet-600"
            cardStyle="border-violet-100"
          />
        </div>
      </section>

      {/* Recent tickets table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Support Tickets
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage the latest submitted tickets.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {filteredTickets.length}{' '}
            {filteredTickets.length === 1 ? 'ticket' : 'tickets'}
          </span>
        </div>

        <div className="overflow-x-auto px-4 pb-4 sm:px-5">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-3 py-4">Ticket Number</th>
                <th className="px-3 py-4">Title</th>
                <th className="px-3 py-4">User</th>
                <th className="px-3 py-4">Category</th>
                <th className="px-3 py-4">Priority</th>
                <th className="px-3 py-4">Status</th>
                <th className="px-3 py-4">Created At</th>
                <th className="px-3 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredTickets.map((ticket) => {
                const item = ticket as unknown as DisplayTicket;

                const userName =
                  typeof item.user === 'string'
                    ? item.user
                    : item.user?.name ?? 'Unknown user';

                const categoryName =
                  typeof item.category === 'string'
                    ? item.category
                    : item.category?.name ?? 'Uncategorized';

                const priority = item.priority ?? 'Medium';
                const normalizedPriority = priority.toLowerCase();

                const priorityStyle =
                  normalizedPriority === 'high'
                    ? 'bg-red-100 text-red-700'
                    : normalizedPriority === 'low'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700';


                const createdAt = item.createdAt ?? item.createdDate;

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-3 py-4 font-semibold text-slate-800">
                      #{item.ticketNumber}
                    </td>

                    <td className="truncate px-3 py-4 font-medium text-slate-800">
                      {item.description?.slice(0,80) ?? 'Untitled ticket'}
                    </td>

                    <td className="px-3 py-4 text-slate-600">
                      {userName}
                    </td>

                    <td className="px-3 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                        {categoryName}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyle}`}
                      >
                        {priority}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <TicketStatus ticket={item} id={String(item.id)} />
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-slate-500">
                      {createdAt
                        ? new Date(createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-slate-500">
                      <button onClick={() => deleteTicket(String(item.id))}
                        style={{ marginRight: '10px', padding: '6px 12px', background: '#EF4444', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
                        delete
                      </button>
                      <button onClick={() => navigate(`/ticket/${item.id}`)}
                        style={{ padding: '6px 12px', background: '#3B82F6', color: '#fff', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
                        view
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredTickets.length === 0 && (
            <div className="py-12 text-center">
              <p className="font-semibold text-slate-800">
                {tickets.length === 0
                  ? 'No support tickets yet'
                  : 'No matching tickets found'}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {tickets.length === 0
                  ? 'Create a ticket to get started.'
                  : 'Try another search term or status filter.'}
              </p>

              {tickets.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setStatus('All');
                  }}
                  className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>
        <Pagination
          page={data?.tickets.page ?? page}
          totalPages={totalPages}
          totalCount={totalCount}
          hasPrevious={Boolean(data?.tickets.hasPrevious)}
          hasNext={Boolean(data?.tickets.hasNext)}
          isPlaceholderData={isPlaceholderData}
          itemLabel="tickets"
          onPageChange={setPage}
        />
      </section>
    </main>
  );
}

function StatCard({
  title,
  count,
  icon,
  iconStyle,
  cardStyle,
}: StatCardProps) {
  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${cardStyle}`}
    >
      <div className="flex items-center gap-4">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl font-bold ${iconStyle}`}
        >
          {icon}
        </span>

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {count}
          </p>
        </div>
      </div>
    </article>
  );
}
