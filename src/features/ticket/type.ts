import { StatusFilter } from './components/TicketSearch';

export interface TicketListParams {
  page: number;
  pageSize: number;
  search: string | undefined;
  status: StatusFilter;
}

export interface PaginatedTicketsResponse {
  items: Ticket[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface TicketListResponse {
  tickets: PaginatedTicketsResponse;
  ticketStatusCounts: TicketStatusCount;
}

export interface TicketStatusCount{
  totalTicketCount: number;
  openTicketCount: number;
  inProgressTicketCount: number;
  resolvedTicketCount: number;
  closedTicketCount: number;
}

//check if we can remove one of the below interfaces, as they seem to be similar
export interface Ticket {
  id: string;
  ticketNumber?: string
  description: string;
  user: string;
  status: 'Open' | 'In Progress' |'Resolved' | 'Closed' | string;
  priority: 'Low' | 'Medium' | 'High' | string;
  category: 'Account' | 'Billing' | 'Network' | string;
  createdDate? : string
}

export type DisplayTicket = {
  id: string | number;
  ticketNumber?: string;
  title?: string; 
  description?: string;
  user?: string | { name?: string; email?: string };
  status?: string;
  priority?: string;
  category?: string | { name?: string };
  createdAt?: string;
  createdDate?: string;
};

export interface TicketFormData {
  description: string;
  user?: string;
  status?: 'Open' | 'In Progress' |'Resolved' | 'Closed';
  priority?: 'Low' | 'Medium' | 'High';
}

export interface TicketFormProps {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  isEditMode?: boolean;
  initialData?: Ticket | null; 
  onSuccess?: (updatedTitle: string) => void;
}

export interface TicketCardProps {
  ticket: Ticket;
  onUpdateStatus: (id: string) => void;
  onDeleteTicket: (id: string) => void;
}

export type StatCardProps = {
  title: string;
  count: number;
  icon: string;
  iconStyle: string;
  cardStyle: string;
};