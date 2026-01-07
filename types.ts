
export interface Client {
  id: string; // CRM Internal ID
  name: string;
  company: string;
  usd_dot?: string;
  ca_number?: string;
  email: string;
  phone: string;
  status: 'Compliant' | 'Non-Compliant' | 'Pending Review';
  fleetSize: number;
  lastContact: string;
  notes: string;
  location?: string;
  city?: string;
  zip?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: 'email' | 'call' | 'social' | 'compliance' | 'admin';
  status: 'pending' | 'completed';
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  clientId?: string;
  meta?: {
    targetEmail?: string;
    draftSubject?: string;
    draftBody?: string;
    [key: string]: any;
  };
}

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string; // YYYY-MM-DD
  clientName: string; // The raw name from the calendar invite
  location: string;
  notes?: string;
  durationMinutes?: number;
}

export interface TechAuditItem {
  id: string;
  name: string;
  status: 'Active' | 'Idle' | 'Broken' | 'Expiring';
  cost: string;
  recommendation: 'Keep' | 'Cancel' | 'Fix';
  actionItem: string;
}

export interface MarketingStat {
  id: string;
  metric: string;
  value: string;
  progress: number; // 0-100
  status: 'On Track' | 'Needs Attention';
}

export interface FileDocument {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  summary?: string;
  content: string;
}

export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  isError?: boolean;
  mapsLinks?: { uri: string, title: string }[];
}