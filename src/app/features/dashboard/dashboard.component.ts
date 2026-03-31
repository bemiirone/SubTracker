import { Component, OnInit, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { differenceInDays, parseISO } from 'date-fns';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { SubscriptionService } from '../../core/services/subscription.service';
import { toMonthly } from '../../shared/utils/billing.utils';

const CHART_COLOURS = [
  '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16',
];

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  protected sub = inject(SubscriptionService);

  protected isDueSoon = computed(() => {
    const next = this.sub.upcomingPayment();
    if (!next) return false;
    return differenceInDays(parseISO(next.next_payment_date), new Date()) <= 3;
  });

  protected barChartData = computed<ChartData<'bar'>>(() => {
    const subs = this.sub.activeSubscriptions();
    return {
      labels: subs.map(s => s.name),
      datasets: [{
        label: 'Monthly Cost (£)',
        data: subs.map(s => +toMonthly(s.cost, s.cycle).toFixed(2)),
        backgroundColor: subs.map((_, i) => CHART_COLOURS[i % CHART_COLOURS.length]),
      }],
    };
  }, { equal: chartDataEqual });

  protected barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true } },
  };

  protected chartData = computed<ChartData<'doughnut'>>(() => {
    const totals = new Map<string, number>();
    for (const s of this.sub.activeSubscriptions()) {
      const key = s.category?.trim() || 'Other';
      totals.set(key, (totals.get(key) ?? 0) + toMonthly(s.cost, s.cycle));
    }
    return {
      labels: [...totals.keys()],
      datasets: [{ data: [...totals.values()] }],
    };
  }, { equal: chartDataEqual });

  protected chartOptions: ChartOptions<'doughnut'> = {
    plugins: { legend: { position: 'bottom' } },
    responsive: true,
  };

  ngOnInit() {
    this.sub.load();
  }
}

function chartDataEqual(a: ChartData, b: ChartData): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

