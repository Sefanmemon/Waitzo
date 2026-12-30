import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonButton, IonInput } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-book',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, IonInput, ReactiveFormsModule, RouterLink],
  template: `
    <app-customer-shell activeTab="book">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('bookTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('bookSubtitle') }}</p>
      </header>

      <section class="ws-card" aria-label="Book appointment form">
        <form class="ws-form" [formGroup]="form" (ngSubmit)="confirmBooking()" novalidate>
          <div class="ws-form-row">
            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cb-service">Service</label>
              <select id="cb-service" class="lq-modal-select" formControlName="service">
                <option value="General consultation">General consultation</option>
                <option value="Dental consultation">Dental consultation</option>
                <option value="Health checkup">Health checkup</option>
              </select>
            </div>

            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cb-date">Date</label>
              <select id="cb-date" class="lq-modal-select" formControlName="date">
                <option value="16 Dec 2026">16 Dec 2026</option>
                <option value="17 Dec 2026">17 Dec 2026</option>
                <option value="18 Dec 2026">18 Dec 2026</option>
              </select>
            </div>
          </div>

          <div class="waitzo-field">
            <span class="waitzo-field__label">Time slot</span>
            <div class="cs-slot-grid">
              @for (slot of slots; track slot) {
                <button
                  type="button"
                  class="lq-secondary-btn cs-slot-btn"
                  [class.cs-slot-btn--active]="selectedSlot === slot"
                  (click)="selectedSlot = slot"
                >
                  {{ slot }}
                </button>
              }
            </div>
          </div>

          <div class="ws-form-row">
            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cb-name">Full name</label>
              <div class="waitzo-input-box">
                <ion-input
                  id="cb-name"
                  class="waitzo-input"
                  type="text"
                  formControlName="name"
                  aria-label="Full name"
                />
              </div>
            </div>

            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cb-mobile">Mobile number</label>
              <div class="waitzo-input-box">
                <ion-input
                  id="cb-mobile"
                  class="waitzo-input"
                  type="tel"
                  inputmode="tel"
                  formControlName="mobile"
                  aria-label="Mobile number"
                />
              </div>
            </div>
          </div>

          @if (bookedRef) {
            <div class="ws-save-banner" role="status">
              Appointment <strong>#{{ bookedRef }}</strong> confirmed.
              <a class="nt-inline-link" routerLink="/customer/check-in">Go to check-in</a>
            </div>
          }

          <ion-button type="submit" class="ws-save-btn">Confirm booking</ion-button>
        </form>
      </section>
    </app-customer-shell>
  `,
})
export class CustomerBookPage {
  private readonly fb = inject(FormBuilder);
  private readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);

  protected readonly slots = ['10:00 AM', '11:30 AM', '02:30 PM', '04:00 PM'];
  protected selectedSlot = '10:00 AM';
  protected bookedRef = '';

  protected readonly form = this.fb.nonNullable.group({
    service: ['General consultation', [Validators.required]],
    date: ['16 Dec 2026', [Validators.required]],
    name: [this.flow.booking().customerName],
    mobile: [this.flow.booking().mobile],
  });

  protected confirmBooking(): void {
    const { service, date, name, mobile } = this.form.getRawValue();
    const booking = this.flow.bookAppointment(service, date, this.selectedSlot, name, mobile);
    this.bookedRef = booking.ref;
  }
}
