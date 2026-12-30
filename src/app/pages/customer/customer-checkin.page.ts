import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-checkin',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, RouterLink],
  template: `
    <app-customer-shell activeTab="checkin">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('checkinTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('checkinSubtitle') }}</p>
      </header>

      <section class="ws-card cs-stack" aria-label="Appointment check-in summary">
        <div class="cs-card-head">
          <h2 class="ws-card__title">Booking #{{ flow.booking().ref }}</h2>
          <span
            class="qc-badge"
            [class.qc-badge--open]="flow.booking().status === 'Checked in'"
            [class.ov-badge--serving]="flow.booking().status !== 'Checked in'"
          >
            {{ flow.booking().status }}
          </span>
        </div>

        <dl class="nt-history-list">
          <div class="nt-history-row">
            <dt>Service</dt>
            <dd>{{ flow.booking().service }}</dd>
          </div>
          <div class="nt-history-row">
            <dt>Date &amp; time</dt>
            <dd>{{ flow.booking().date }} &bull; {{ flow.booking().time }}</dd>
          </div>
          <div class="nt-history-row">
            <dt>Customer</dt>
            <dd>{{ flow.booking().customerName }}</dd>
          </div>
        </dl>

        @if (checkedInNote) {
          <div class="ws-save-banner" role="status">{{ checkedInNote }}</div>
        }

        <div class="nt-actions">
          <ion-button type="button" class="ws-save-btn" (click)="checkIn()">Check in now</ion-button>
          <a class="lq-secondary-btn cs-cta-link" routerLink="/customer/reschedule">Reschedule</a>
        </div>
      </section>
    </app-customer-shell>
  `,
})
export class CustomerCheckinPage {
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);
  protected checkedInNote = '';

  protected checkIn(): void {
    this.flow.checkInAppointment();
    this.checkedInNote = `Checked in for #${this.flow.booking().ref}. Proceed to reception.`;
  }
}
