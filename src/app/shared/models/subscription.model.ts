export type BillingCycle = 'weekly' | 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  cost: number;
  currency: string;
  cycle: BillingCycle;
  start_date: string;         // ISO date YYYY-MM-DD
  next_payment_date: string;  // ISO date YYYY-MM-DD
  category: string | null;
  is_active: boolean;
  created_at: string;
}

// Used for insert — DB generates id, user_id (via RLS), created_at
export type SubscriptionInsert = Omit<Subscription, 'id' | 'user_id' | 'created_at'>;

// Used for update — all fields optional
export type SubscriptionUpdate = Partial<SubscriptionInsert>;
