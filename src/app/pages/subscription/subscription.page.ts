import { Component, inject } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  briefcaseOutline,
  calendarOutline,
  cardOutline,
  gitBranchOutline,
  gridOutline,
  layersOutline,
  notificationsOutline,
  peopleOutline,
  personAddOutline,
  settingsOutline,
  statsChartOutline,
  tvOutline,
} from 'ionicons/icons';

import { getStoredAuthToken } from '../../core/auth/auth-token.util';
import {
  BUSINESS_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { ApiService } from '../../shared/services/api.service';

interface UsageMetric {
  label: string;
  usageText: string;
  current: number;
  max: number;
  percent: number;
}

interface InvoiceRow {
  invoice: string;
  date: string;
  amount: string;
  status: 'Paid';
}

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [IonButton, WorkspaceShellComponent],
  templateUrl: './subscription.page.html',
  styleUrls: ['./subscription.page.scss'],
})
export class SubscriptionPage {
  private readonly api = inject(ApiService, { optional: true });
  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'subscription';
  protected statusFeedback = '';

  protected usageMetrics: UsageMetric[] = [
    { label: 'Tokens', usageText: '1,820 / 3,000', current: 1820, max: 3000, percent: 60.7 },
    { label: 'Counters', usageText: '2 / 3', current: 2, max: 3, percent: 66.7 },
    { label: 'Branches', usageText: '1 / 1', current: 1, max: 1, percent: 100 },
  ];

  protected invoices: InvoiceRow[] = [
    { invoice: 'WZ-INV-1201', date: '15 Dec 2026', amount: '\u20b9699', status: 'Paid' },
    { invoice: 'WZ-INV-1101', date: '15 Nov 2026', amount: '\u20b9699', status: 'Paid' },
    { invoice: 'WZ-INV-1001', date: '15 Oct 2026', amount: '\u20b9699', status: 'Paid' },
  ];

  constructor() {
    addIcons({
      briefcaseOutline,
      calendarOutline,
      cardOutline,
      gitBranchOutline,
      gridOutline,
      layersOutline,
      notificationsOutline,
      peopleOutline,
      personAddOutline,
      settingsOutline,
      statsChartOutline,
      tvOutline,
    });

    if (this.api && getStoredAuthToken()) {
      void this.api
        .get<{ usageMetrics: UsageMetric[]; invoices: InvoiceRow[] }>('/subscription')
        .then((res) => {
          if (Array.isArray(res.data?.usageMetrics) && res.data.usageMetrics.length > 0) {
            this.usageMetrics = res.data.usageMetrics;
          }
          if (Array.isArray(res.data?.invoices) && res.data.invoices.length > 0) {
            this.invoices = res.data.invoices;
          }
        })
        .catch(() => undefined);
    }
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected upgradePlan(): void {
    this.statusFeedback = 'Plan upgrade options are ready for review (Enterprise: 10,000 tokens / month).';
    if (this.api && getStoredAuthToken()) {
      void this.api
        .post('/subscription/upgrade', { targetPlan: 'Enterprise' })
        .then((res) => {
          if (res.message) {
            this.statusFeedback = res.message;
          }
        })
        .catch(() => undefined);
    }
  }

  protected manageSubscription(): void {
    this.statusFeedback = 'Professional plan renewal scheduled for 15 January 2027.';
    if (this.api && getStoredAuthToken()) {
      void this.api
        .post('/subscription/manage', {})
        .then((res) => {
          if (res.message) {
            this.statusFeedback = res.message;
          }
        })
        .catch(() => undefined);
    }
  }

  protected downloadInvoice(invoice: string): void {
    this.statusFeedback = `Invoice ${invoice} downloaded.`;
    if (this.api && getStoredAuthToken()) {
      void this.api
        .get(`/subscription/invoices/${invoice}/download`)
        .then((res) => {
          if (res.message) {
            this.statusFeedback = res.message;
          }
        })
        .catch(() => undefined);
    }
  }
}
