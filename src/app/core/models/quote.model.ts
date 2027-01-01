export type QuoteStatus = 'NEW' | 'IN_PROGRESS' | 'DONE';

export interface QuoteCreate {
  customerName: string;
  company: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  items: { productId: number; quantity: number }[];
}

export interface Quote {
  id: number;
  number: string;
  customerName: string;
  company: string | null;
  email: string;
  phone: string | null;
  topic: string | null;
  message: string;
  status: QuoteStatus;
  internalNote: string;
  createdAt: string;
  items: { productName: string; quantity: number }[];
}

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  NEW: 'Nouvelle',
  IN_PROGRESS: 'En cours',
  DONE: 'Traitée',
};
