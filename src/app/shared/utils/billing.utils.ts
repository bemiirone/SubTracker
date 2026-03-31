import { BillingCycle } from '../models/subscription.model';

export function toMonthly(cost: number, cycle: BillingCycle): number {
  switch (cycle) {
    case 'weekly':  return cost * 52 / 12;
    case 'monthly': return cost;
    case 'yearly':  return cost / 12;
  }
}
