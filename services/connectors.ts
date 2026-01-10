
import { FinancialRecord } from '../types';

/**
 * MILA NEURAL SERVICE: Financial Quad-Link
 * Populated with real data from Dr. Gillis's Dec 2025/Jan 2026 statements.
 */

export const mockFinancialStream: FinancialRecord[] = [
  { id: 'tx_tesla_01', platform: 'Wave', amount: 403.00, customer: 'Tesla Financial', status: 'Settled', timestamp: '2025-06-26T09:00:00Z', reference: 'Model 3 Lease' },
  { id: 'tx_hayward_01', platform: 'Wave', amount: 25.00, customer: 'Danny A Plus Hayward', status: 'Settled', timestamp: '2025-07-03T12:30:00Z', reference: 'Client Meal' },
  { id: 'tx_equip_01', platform: 'Wave', amount: 850.00, customer: 'Field Software', status: 'Settled', timestamp: '2025-07-03T14:00:00Z', reference: 'CARB Integration' },
  { id: 'tx_pp_total', platform: 'PayPal', amount: 7178.52, customer: 'Monthly Revenue', status: 'Settled', timestamp: '2025-12-31T23:59:59Z', reference: 'Dec 2025 Statement' },
  { id: 'tx_st_clean', platform: 'Stripe', amount: 75.00, customer: 'Clean Roofing OBD', status: 'Settled', timestamp: '2026-01-06T14:25:00Z', reference: 'INV0141' },
  { id: 'tx_st_ebc', platform: 'Stripe', amount: 450.00, customer: 'Eastbay Concrete', status: 'Settled', timestamp: new Date().toISOString(), reference: 'INV-2026-001' }
];

export const getFinancialHealth = () => {
  return {
    stripe: { val: 1420.50, lastSync: "1 min ago", status: "ACTIVE" },
    paypal: { val: 1630.51, lastSync: "12 mins ago", status: "STABLE" },
    wave: { val: 5969.38, lastSync: "Just now", status: "SYNCED" }, // Total from QuickBooks OCR
    invoiceSimple: { val: 3, lastSync: "45 mins ago", status: "PENDING_DRAFTS" }, 
  };
};
