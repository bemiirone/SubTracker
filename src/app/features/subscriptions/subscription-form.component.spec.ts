import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideToastr } from 'ngx-toastr';
import { provideAnimations } from '@angular/platform-browser/animations';
import { SubscriptionFormComponent } from './subscription-form.component';
import { SubscriptionService } from '../../core/services/subscription.service';

describe('SubscriptionFormComponent', () => {
  let component: SubscriptionFormComponent;
  let fixture: ComponentFixture<SubscriptionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionFormComponent],
      providers: [
        provideAnimations(),
        provideToastr(),
        {
          provide: SubscriptionService,
          useValue: {
            subscriptions: signal([]),
            loading: signal(false),
            add: async () => {},
            update: async () => {},
          },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubscriptionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
