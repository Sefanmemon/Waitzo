import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-token',
  standalone: true,
  imports: [CustomerShellComponent, RouterLink],
  template: `
    <app-customer-shell activeTab="track">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('tokenTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('tokenSubtitle') }}</p>
      </header>

      <div class="cc-grid">
        <section class="ws-card cc-current-card" aria-label="Generated token">
          <div class="cc-current-card__top">
            <h2 class="ws-card__title">Your queue token</h2>
            <span class="qc-badge qc-badge--open">Confirmed</span>
          </div>

          <div class="cc-hero">
            <div class="cc-hero__token">{{ flow.activeToken() }}</div>
            <span class="cc-hero__label">{{ flow.selectedService() }} &bull; {{ flow.activeEstWait() }}</span>
          </div>

          <div class="nt-actions cs-center-actions">
            <a class="lq-new-btn cs-cta-link" routerLink="/customer/status">{{ i18n.t('navTrack') }}</a>
            <a class="lq-secondary-btn cs-cta-link" routerLink="/customer/book">{{ i18n.t('navBook') }}</a>
          </div>
        </section>

        <aside class="ws-card" aria-label="Visit summary">
          <h2 class="ws-card__title">Token details</h2>
          <dl class="nt-history-list">
            <div class="nt-history-row">
              <dt>Branch</dt>
              <dd>Main branch</dd>
            </div>
            <div class="nt-history-row">
              <dt>Service</dt>
              <dd>{{ flow.selectedService() }}</dd>
            </div>
            <div class="nt-history-row">
              <dt>Estimated wait</dt>
              <dd>{{ flow.activeEstWait() }}</dd>
            </div>
            <div class="nt-history-row">
              <dt>Status</dt>
              <dd>{{ flow.trackingStatus() }}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </app-customer-shell>
  `,
})
export class CustomerTokenPage {
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);
}
