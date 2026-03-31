import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ToastrService } from 'ngx-toastr';
import { SubscriptionService } from '../../core/services/subscription.service';
import { SubscriptionFormComponent } from './subscription-form.component';
import { Subscription } from '../../shared/models/subscription.model';

@Component({
  selector: 'app-subscription-list',
  imports: [CurrencyPipe, DatePipe, SubscriptionFormComponent],
  templateUrl: './subscription-list.component.html',
  styleUrl: './subscription-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriptionListComponent implements OnInit {
  protected sub = inject(SubscriptionService);
  private toastr = inject(ToastrService);

  protected showForm = signal(false);
  protected editTarget = signal<Subscription | null>(null);
  protected confirmDeleteId = signal<string | null>(null);

  ngOnInit() {
    this.sub.load();
  }

  protected openAdd() {
    this.editTarget.set(null);
    this.showForm.set(true);
  }

  protected openEdit(s: Subscription) {
    this.editTarget.set(s);
    this.showForm.set(true);
  }

  protected closeForm() {
    this.showForm.set(false);
    this.editTarget.set(null);
  }

  protected requestDelete(id: string) {
    this.confirmDeleteId.set(id);
  }

  protected cancelDelete() {
    this.confirmDeleteId.set(null);
  }

  protected async confirmDelete(id: string) {
    this.confirmDeleteId.set(null);
    try {
      await this.sub.remove(id);
      this.toastr.success('Subscription deleted');
    } catch (e) {
      this.toastr.error(e instanceof Error ? e.message : 'Could not delete subscription');
    }
  }
}
