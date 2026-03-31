import { Component, Input, OnInit, inject, signal, output, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { SubscriptionService } from '../../core/services/subscription.service';
import { Subscription, SubscriptionInsert } from '../../shared/models/subscription.model';

@Component({
  selector: 'app-subscription-form',
  imports: [ReactiveFormsModule],
  templateUrl: './subscription-form.component.html',
  styleUrl: './subscription-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscriptionFormComponent implements OnInit {
  @Input() subscription: Subscription | null = null;
  closed = output<void>();

  private fb = inject(FormBuilder);
  private sub = inject(SubscriptionService);
  private toastr = inject(ToastrService);

  protected readonly currencies = ['GBP', 'USD', 'EUR', 'CAD', 'AUD', 'JPY', 'CHF'];

  protected saving = signal(false);
  protected error = signal<string | null>(null);

  protected form = this.fb.nonNullable.group({
    name:       ['', Validators.required],
    cost:       [0, [Validators.required, Validators.min(0)]],
    currency:   ['GBP', Validators.required],
    cycle:      ['monthly' as 'weekly' | 'monthly' | 'yearly', Validators.required],
    start_date: ['', Validators.required],
    category:   [''],
    is_active:  [true],
  });

  ngOnInit() {
    if (this.subscription) {
      this.form.patchValue({
        name:       this.subscription.name,
        cost:       this.subscription.cost,
        currency:   this.subscription.currency,
        cycle:      this.subscription.cycle,
        start_date: this.subscription.start_date,
        category:   this.subscription.category ?? '',
        is_active:  this.subscription.is_active,
      });
    }
  }

  protected get isEditMode() {
    return this.subscription !== null;
  }

  protected async submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    this.error.set(null);
    const raw = this.form.getRawValue();
    const payload: SubscriptionInsert = {
      name:              raw.name,
      cost:              raw.cost,
      currency:          raw.currency,
      cycle:             raw.cycle,
      start_date:        raw.start_date,
      next_payment_date: raw.start_date, // recomputed in service
      category:          raw.category || null,
      is_active:         raw.is_active,
    };
    try {
      if (this.isEditMode) {
        await this.sub.update(this.subscription!.id, payload);
        this.toastr.success('Subscription updated');
      } else {
        await this.sub.add(payload);
        this.toastr.success('Subscription added');
      }
      this.closed.emit();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Something went wrong';
      this.toastr.error(msg);
      this.error.set(msg);
    } finally {
      this.saving.set(false);
    }
  }
}
