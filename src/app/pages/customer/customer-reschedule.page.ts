import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-reschedule',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, ReactiveFormsModule, RouterLink],
  template: `
    <app-customer-shell activeTab="reschedule">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('rescheduleTitle') }}</h1>
        <p class="ws-page-header__subtitle">
          Booking #{{ flow.booking().ref }} &bull; {{ i18n.t('rescheduleSubtitle') }}
        </p>
      </header>

      <section class="ws-card" aria-label="Reschedule appointment form">
        <form class="ws-form" [formGroup]="form" (ngSubmit)="saveReschedule()" novalidate>
          <div class="ws-form-row">
            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cr-date">New date</label>
              <select id="cr-date" class="lq-modal-select" formControlName="date">
                <option value="17 Dec 2026">17 Dec 2026</option>
                <option value="18 Dec 2026">18 Dec 2026</option>
                <option value="19 Dec 2026">19 Dec 2026</option>
              </select>
            </div>

            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cr-time">New time</label>
              <select id="cr-time" class="lq-modal-select" formControlName="time">
                <option value="10:30 AM">10:30 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="03:30 PM">03:30 PM</option>
              </select>
            </div>
          </div>

          @if (savedMessage) {
            <div class="ws-save-banner" role="status">{{ savedMessage }}</div>
          }

          <div class="nt-actions">
            <ion-button type="submit" class="ws-save-btn">Update appointment</ion-button>
            <a class="lq-secondary-btn cs-cta-link" routerLink="/customer/check-in">Back to check-in</a>
          </div>
        </form>
      </section>
    </app-customer-shell>
  `,
})
export class CustomerReschedulePage {
  private readonly fb = inject(FormBuilder);
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);
  protected savedMessage = '';

  protected readonly form = this.fb.nonNullable.group({
    date: ['17 Dec 2026'],
    time: ['10:30 AM'],
  });

  protected saveReschedule(): void {
    const { date, time } = this.form.getRawValue();
    this.flow.rescheduleAppointment(date, time);
    this.savedMessage = `Rescheduled #${this.flow.booking().ref} to ${date} at ${time}.`;
  }
}
