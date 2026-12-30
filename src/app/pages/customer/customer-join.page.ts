import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonInput } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';
import { QueueStoreService } from '../../shared/services/queue-store.service';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-join',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, IonInput, ReactiveFormsModule, RouterLink],
  template: `
    <app-customer-shell activeTab="join">
      <header class="lq-header-row">
        <div>
          <h1 class="ws-page-header__title">{{ i18n.t('joinTitle') }}</h1>
          <p class="ws-page-header__subtitle">{{ i18n.t('joinSubtitle') }}</p>
        </div>

        <ion-button type="button" class="lq-new-btn" (click)="continueToServices()">
          {{ i18n.t('joinBtn') }}
        </ion-button>
      </header>

      <section class="lq-kpis" aria-label="Branch queue summary">
        <article class="lq-kpi-card">
          <span class="lq-kpi-card__label">Now serving</span>
          <strong class="lq-kpi-card__value">{{ store.currentToken }}</strong>
          <span class="lq-kpi-card__note">Main branch</span>
        </article>
        <article class="lq-kpi-card">
          <span class="lq-kpi-card__label">Waiting</span>
          <strong class="lq-kpi-card__value">{{ store.waitingCount }}</strong>
          <span class="lq-kpi-card__note">Active queue</span>
        </article>
        <article class="lq-kpi-card">
          <span class="lq-kpi-card__label">Estimated wait</span>
          <strong class="lq-kpi-card__value">{{ store.averageWait }}</strong>
          <span class="lq-kpi-card__note">Approximate</span>
        </article>
        <article class="lq-kpi-card">
          <span class="lq-kpi-card__label">Your token</span>
          <strong class="lq-kpi-card__value">{{ flow.activeToken() }}</strong>
          <span class="lq-kpi-card__note">{{ flow.trackingStatus() }}</span>
        </article>
      </section>

      <div class="cs-grid">
        <section class="ws-card cs-stack" aria-label="QR check-in">
          <div class="cs-card-head">
            <h2 class="ws-card__title">Waitzo Clinic</h2>
            <span class="qc-badge qc-badge--open">Open now</span>
          </div>

          <form class="ws-form" [formGroup]="form" (ngSubmit)="continueToServices()" novalidate>
            <div class="waitzo-field">
              <label class="waitzo-field__label" for="cs-qr-code">{{ i18n.t('branchCodeLabel') }}</label>
              <div class="waitzo-input-box">
                <ion-input
                  id="cs-qr-code"
                  class="waitzo-input"
                  type="text"
                  formControlName="code"
                  placeholder="ST-8421"
                  aria-label="Branch QR code"
                />
              </div>
            </div>

            <ion-button expand="block" type="submit" class="waitzo-primary-btn">{{ i18n.t('joinBtn') }}</ion-button>
          </form>
        </section>

        <section class="ws-card cs-stack" aria-label="Quick customer actions">
          <h2 class="ws-card__title">Quick actions</h2>
          <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/status">{{ i18n.t('navTrack') }}</a>
          <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/book">{{ i18n.t('navBook') }}</a>
          <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/check-in">{{ i18n.t('navCheckin') }}</a>
          <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/reschedule">{{ i18n.t('navReschedule') }}</a>
        </section>
      </div>
    </app-customer-shell>
  `,
})
export class CustomerJoinPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly flow = inject(CustomerFlowService);
  protected readonly store = inject(QueueStoreService);
  protected readonly i18n = inject(CustomerI18nService);

  protected readonly form = this.fb.nonNullable.group({
    code: [this.flow.branchCode(), [Validators.required]],
  });

  protected continueToServices(): void {
    this.flow.joinWithCode(this.form.controls.code.value);
    void this.router.navigate(['/customer/services']);
  }
}
