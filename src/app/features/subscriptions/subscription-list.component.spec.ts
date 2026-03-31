import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideToastr } from 'ngx-toastr';
import { provideAnimations } from '@angular/platform-browser/animations';
import { SubscriptionListComponent } from './subscription-list.component';
import { SubscriptionService } from '../../core/services/subscription.service';

describe('SubscriptionListComponent', () => {
  let component: SubscriptionListComponent;
  let fixture: ComponentFixture<SubscriptionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionListComponent],
      providers: [
        provideAnimations(),
        provideToastr(),
        {
          provide: SubscriptionService,
          useValue: {
            subscriptions: signal([]),
            activeSubscriptions: signal([]),
            loading: signal(false),
            error: signal(null),
            monthlyTotal: signal(0),
            upcomingPayment: signal(null),
            load: async () => {},
            remove: async () => {},
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubscriptionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
