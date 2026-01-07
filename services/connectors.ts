
import { generateResponse } from './gemini';

// --- SMS Intake Simulator ---
export interface IncomingSMS {
  id: string;
  from: string;
  body: string;
  timestamp: string;
  parsed: boolean;
}

export const mockIncomingSMS: IncomingSMS[] = [
  { id: 'sms1', from: '(209) 555-0123', body: 'Need smoke test for 3 trucks at 456 Main St Stockton tomorrow morning.', timestamp: new Date().toISOString(), parsed: false },
  { id: 'sms2', from: '(916) 555-9876', body: 'This is Mike from Mendocino. We have a passing VIN but need the certificate emailed to mike@mfg.com', timestamp: new Date().toISOString(), parsed: false }
];

// --- PayPal Reconciliation ---
export interface PayPalTransaction {
  id: string;
  sender: string;
  amount: number;
  vin?: string;
  status: 'Matched' | 'Unreconciled';
  date: string;
}

export const mockPayPalTransactions: PayPalTransaction[] = [
  { id: 'pp1', sender: 'Southwest Construction', amount: 450.00, vin: '1N4AL3AP...', status: 'Matched', date: '2025-12-09' },
  { id: 'pp2', sender: 'Yandell Truckaway', amount: 75.00, vin: '2G1WF5EX...', status: 'Matched', date: '2025-12-08' },
  { id: 'pp3', sender: 'Unknown Sender', amount: 250.00, status: 'Unreconciled', date: '2025-12-10' }
];

// --- Search Console Insights ---
export interface GSCStatus {
  indexingErrors: number;
  totalValidPages: number;
  topKeywords: { term: string; clicks: number; position: number }[];
  lastCrawl: string;
  siteUrl: string;
}

export const getGSCStatus = async (): Promise<GSCStatus> => {
  // Simulator for Google Search Console API response
  return {
    indexingErrors: 2,
    totalValidPages: 42,
    topKeywords: [
      { term: 'mobile smoke test norcal', clicks: 124, position: 1.2 },
      { term: 'carb compliance stockton', clicks: 89, position: 2.4 },
      { term: 'ovi test mobile service', clicks: 56, position: 3.1 },
      { term: 'norcal carb mobile reviews', clicks: 42, position: 1.0 }
    ],
    lastCrawl: '2025-12-26',
    siteUrl: 'https://www.norcalcarbmobile.com/'
  };
};

// --- Logic to parse SMS via Gemini ---
export const parseIncomingSMS = async (sms: IncomingSMS) => {
  const prompt = `Parse this incoming customer SMS for NorCal CARB Mobile: "${sms.body}". 
  Extract: Customer Name, Location, Number of Vehicles, Service Type.
  Return a brief JSON summary.`;
  return await generateResponse(prompt, "You are a specialized SMS dispatcher for a trucking compliance business.");
};
