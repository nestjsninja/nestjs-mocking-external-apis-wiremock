export interface Charge {
  id: string;
  status: 'succeeded' | 'pending' | 'failed';
  amount: number;
  currency: string;
  customerId: string;
  createdAt: string;
}

export interface CreateChargeRequest {
  amount: number;
  currency: string;
  customerId: string;
}

export interface Refund {
  id: string;
  chargeId: string;
  status: 'refunded';
  createdAt: string;
}

export interface Balance {
  available: number;
  pending: number;
  currency: string;
}
