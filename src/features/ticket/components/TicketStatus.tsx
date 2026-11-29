import { toast } from 'react-hot-toast';
import {
    useUpdateTicketStatusMutation,
} from '../hooks/useTicketsQuery';

export default function TicketStatus({ ticket, id }: { ticket: any; id: string }) {

    const statusOptions = ['Open', 'InProgress', 'Resolved', 'Closed'];
    const updateStatusMutation = useUpdateTicketStatusMutation();

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newStatus = e.target.value;
        console.log("1. Dropdown selected:", e.target.value);
        if (ticket?.status === newStatus) {
            toast.error('No changes detected. Update aborted.');
            return;
        }

        // Automatically updates both ['tickets'] and ['tickets', 'detail', id] caches
        updateStatusMutation.mutate({ ticketId: id, newStatus });
    };

    const normalizedStatus = (ticket.status ?? "open").toLowerCase().trim();

    const statusStyle =
        normalizedStatus === "resolved"
            ? "bg-emerald-100 text-emerald-700"
            : normalizedStatus === "inprogress" || normalizedStatus === "in progress"
                ? "bg-violet-100 text-violet-700"
                : normalizedStatus === "closed"
                    ? "bg-slate-100 text-slate-700"
                    : "bg-blue-100 text-blue-700";

    const arrowColor =
        normalizedStatus === "resolved"
            ? "border-t-emerald-700"
            : normalizedStatus === "inprogress" || normalizedStatus === "in progress"
                ? "border-t-violet-700"
                : normalizedStatus === "closed"
                    ? "border-t-slate-700"
                    : "border-t-blue-700";


    return (

        <div className="relative inline-block">
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm ${statusStyle} ${updateStatusMutation.isPending ? "opacity-60" : ""
                    }`}
            >
                {ticket.status}
                <span
                    className={`ml-0.5 h-0 w-0 border-x-4 border-t-4 border-x-transparent ${arrowColor}`}
                />
            </span>
            <select
                value={ticket.status}
                onChange={handleStatusChange}
                disabled={updateStatusMutation.isPending}
                className="absolute inset-0 w-full h-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                title="Click to change status"
            >
                {statusOptions.map((status) => (
                    <option key={status} value={status}>
                        {status}
                    </option>
                ))}
            </select>
        </div>
    )
}