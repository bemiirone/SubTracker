import { Injectable, inject, signal, computed } from '@angular/core';
import { addWeeks, addMonths, addYears, parseISO, format, isAfter, startOfDay } from 'date-fns';
import { SupabaseService } from './supabase.service';
import { AuthService } from './auth.service';
import { BillingCycle, Subscription, SubscriptionInsert, SubscriptionUpdate } from '../../shared/models/subscription.model';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private supabase = inject(SupabaseService).client;
  private auth = inject(AuthService);

  private _subscriptions = signal<Subscription[]>([]);
  private _loading = signal(false);
  private _error = signal<string | null>(null);

  readonly subscriptions = this._subscriptions.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  readonly activeSubscriptions = computed(() =>
    this._subscriptions().filter(s => s.is_active)
  );

  readonly monthlyTotal = computed(() =>
    this.activeSubscriptions().reduce((sum, s) => sum + toMonthly(s.cost, s.cycle), 0)
  );

  readonly upcomingPayment = computed(() => {
    const active = [...this.activeSubscriptions()];
    return active.sort((a, b) =>
      new Date(a.next_payment_date).getTime() - new Date(b.next_payment_date).getTime()
    )[0] ?? null;
  });

  async load(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    const { data, error } = await this.supabase
      .from('subscriptions')
      .select('*')
      .order('next_payment_date', { ascending: true });
    this._loading.set(false);
    if (error) { this._error.set(error.message); return; }
    this._subscriptions.set((data ?? []) as Subscription[]);
  }

  async add(data: SubscriptionInsert): Promise<void> {
    const user_id = this.auth.user()?.id;
    if (!user_id) throw new Error('Not authenticated');
    const payload = { ...data, user_id, next_payment_date: computeNextPaymentDate(data.start_date, data.cycle) };
    const { error } = await this.supabase.from('subscriptions').insert(payload);
    if (error) throw new Error(error.message);
    await this.load();
  }

  async update(id: string, data: SubscriptionUpdate): Promise<void> {
    const existing = this._subscriptions().find(s => s.id === id);
    const start = data.start_date ?? existing?.start_date;
    const cycle = data.cycle ?? existing?.cycle;
    const payload: SubscriptionUpdate = { ...data };
    if (start && cycle) {
      payload.next_payment_date = computeNextPaymentDate(start, cycle);
    }
    const { error } = await this.supabase.from('subscriptions').update(payload).eq('id', id);
    if (error) throw new Error(error.message);
    await this.load();
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.from('subscriptions').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await this.load();
  }
}

function computeNextPaymentDate(startDate: string, cycle: BillingCycle): string {
  const today = startOfDay(new Date());
  let date = parseISO(startDate);
  if (!isAfter(date, today)) {
    switch (cycle) {
      case 'weekly':
        while (!isAfter(date, today)) date = addWeeks(date, 1);
        break;
      case 'monthly':
        while (!isAfter(date, today)) date = addMonths(date, 1);
        break;
      case 'yearly':
        while (!isAfter(date, today)) date = addYears(date, 1);
        break;
    }
  }
  return format(date, 'yyyy-MM-dd');
}

function toMonthly(cost: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':  return cost * 52 / 12;
    case 'monthly': return cost;
    case 'yearly':  return cost / 12;
  }
}
