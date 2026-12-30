import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';
import { QueueStoreService, type ServiceQueueState } from '../../shared/services/queue-store.service';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-services',
  standalone: true,
  imports: [CustomerShellComponent],
  template: `
    <app-customer-shell activeTab="services">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('servicesTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('servicesSubtitle') }}</p>
      </header>

      <section class="qc-cards" aria-label="Available services">
        @for (service of store.services; track service.id) {
          <article class="qc-card">
            <h2 class="qc-card__title">{{ service.title }}</h2>
            <span
              class="qc-badge"
              [class.qc-badge--open]="service.status === 'Open'"
              [class.qc-badge--paused]="service.status === 'Paused'"
            >
              {{ service.status }}
            </span>
            <div class="qc-card__token">{{ service.token }}</div>

            <div class="qc-card__footer">
              <span class="qc-card__waiting">{{ service.waiting }} waiting &bull; {{ service.estWait }}</span>
              <button
                type="button"
                class="lq-secondary-btn qc-manage-btn"
                [disabled]="service.status === 'Paused'"
                (click)="chooseService(service)"
              >
                {{ service.status === 'Paused' ? 'Paused' : 'Continue' }}
              </button>
            </div>
          </article>
        }
      </section>
    </app-customer-shell>
  `,
})
export class CustomerServicesPage {
  protected readonly store = inject(QueueStoreService);
  protected readonly i18n = inject(CustomerI18nService);
  private readonly flow = inject(CustomerFlowService);
  private readonly router = inject(Router);

  protected chooseService(service: ServiceQueueState): void {
    this.flow.selectService(service.title, service.estWait);
    void this.router.navigate(['/customer/details']);
  }
}
