import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';
import { QueueStoreService } from '../../shared/services/queue-store.service';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-status',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, RouterLink],
  template: `
    <app-customer-shell activeTab="track">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('trackTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('trackSubtitle') }}</p>
      </header>

      <div class="cc-grid">
        <section class="ws-card cc-current-card" aria-label="Your token status">
          <div class="cc-current-card__top">
            <h2 class="ws-card__title">Your token</h2>
            <span class="qc-badge qc-badge--open">{{ flow.trackingStatus() }}</span>
          </div>

          <div class="cc-hero">
            <div class="cc-hero__token">{{ flow.activeToken() }}</div>
            <span class="cc-hero__label">{{ flow.selectedService() }} &bull; {{ flow.activeEstWait() }}</span>
          </div>

          <ion-button expand="block" type="button" class="ws-save-btn" (click)="flow.refreshTracking()">
            Refresh status
          </ion-button>
        </section>

        <aside class="nt-side-stack">
          <section class="ws-card" aria-label="Live counter tracking">
            <h2 class="ws-card__title">Now serving</h2>
            <div class="cc-summary-row">
              <strong class="cc-summary-completed">{{ store.currentToken }}</strong>
              <span class="cc-summary-waiting">{{ store.waitingCount }} people ahead</span>
            </div>
          </section>

          <section class="ws-card cs-stack" aria-label="Next steps">
            <h2 class="ws-card__title">Visit actions</h2>
            <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/feedback">{{ i18n.t('navFeedback') }}</a>
            <a class="lq-secondary-btn cs-action-btn" routerLink="/customer/check-in">{{ i18n.t('navCheckin') }}</a>
          </section>
        </aside>
      </div>
    </app-customer-shell>
  `,
})
export class CustomerStatusPage {
  protected readonly store = inject(QueueStoreService);
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);
}
