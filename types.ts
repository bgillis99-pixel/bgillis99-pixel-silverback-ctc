// FIX: import React to use React.ElementType
import React from 'react';

export interface FinancialRecord {
  id: string;
  platform: 'Stripe' | 'PayPal' | 'Wave' | 'InvoiceSimple';
  amount: number;
  customer: string;
  status: 'Clearing' | 'Settled' | 'Draft' | 'Sent';
  timestamp: string;
  reference?: string;
}

export interface Client {
  id: 'string';
  name: string;
  company: string;
  usd_dot?: string;
  ca_number?: string;
  email: string;
  phone: string;
  status: 'Compliant' | 'Non-Compliant' | 'Pending Review';
  category: 'Lead' | 'Customer';
  fleetSize: number;
  lastContact: string;
  lastTestDate?: string;
  retestDue?: string;
  vehicleType?: 'Standard' | 'Motorhome' | 'RV' | 'AG';
  notes: string;
  location?: string;
  city?: string;
  zip?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: 'email' | 'call' | 'social' | 'compliance' | 'admin' | 'dispute' | 'droid_action';
  status: 'pending' | 'completed';
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  clientId?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string;
  clientName: string;
  location: string;
  notes?: string;
  durationMinutes?: number;
  priority?: 'high' | 'medium' | 'low';
}

export interface MarketingStat {
  id: string;
  metric: string;
  value: string;
  progress: number;
  status: 'On Track' | 'Needs Attention';
}

export interface FileDocument {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  summary?: string;
  content?: string;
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
  statusSteps?: string[]; 
}

export type NeuralState = 'IDLE' | 'GROUNDING' | 'THINKING' | 'EXECUTING' | 'SYNCING' | 'THROTTLED' | 'CALIBRATING' | 'DROID_ACTIVE';

export type DroidType = 'SCHEDULER' | 'INVOICER' | 'BLASTER' | 'REPORTER' | 'CLEANER';

export interface TechStackItem {
  id: string;
  component: string;
  technology: string;
  cost: string;
  notes: string;
  icon: React.ElementType;
  color: string;
}