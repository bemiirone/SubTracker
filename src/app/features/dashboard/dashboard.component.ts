import { Component, OnInit, inject, computed } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { differenceInDays, parseISO } from 'date-fns';
import { SubscriptionService } from '../../core/services/subscription.service';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  protected sub = inject(SubscriptionService);

  protected isDueSoon = computed(() => {
    const next = this.sub.upcomingPayment();
    if (!next) return false;
    return differenceInDays(parseISO(next.next_payment_date), new Date()) <= 3;
  });

  ngOnInit() {
    this.sub.load();
  }
}
