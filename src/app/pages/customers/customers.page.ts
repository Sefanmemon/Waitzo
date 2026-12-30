import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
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

interface CustomerRecord {
  id: string;
  name: string;
  initials: string;
  phone: string;
  service: 'General' | 'Dental' | 'Checkup';
  lastVisit: string;
  daysAgo: number;
  visits: number;
  consent: 'Opted in' | 'No consent' | 'Anonymous';
  lastToken: string;
  rating: string;
  history: string[];
}

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [FormsModule, IonButton, WorkspaceShellComponent],
  templateUrl: './customers.page.html',
  styleUrls: ['./customers.page.scss'],
})
export class CustomersPage {
  private readonly api = inject(ApiService, { optional: true });
  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'customers';
  protected selectedService = 'All services';
  protected selectedRange = 'Last 30 days';
  protected searchQuery = '';
  protected selectedId = 'cu-1';
  protected showHistory = false;
  protected exportMessage = '';

  protected customers: CustomerRecord[] = [
    {
      id: 'cu-1',
      name: 'Aarav P.',
      initials: 'AP',
      phone: '+91 98XXX XXXXX',
      service: 'General',
      lastVisit: '15 Dec',
      daysAgo: 2,
      visits: 4,
      consent: 'Opted in',
      lastToken: 'A-024',
      rating: '4 / 5',
      history: ['15 Dec · A-024 · General', '06 Dec · A-011 · General'],
    },
    {
      id: 'cu-2',
      name: 'Neha S.',
      initials: 'NS',
      phone: 'Masked',
      service: 'Dental',
      lastVisit: '15 Dec',
      daysAgo: 2,
      visits: 2,
      consent: 'No consent',
      lastToken: 'B-018',
      rating: '5 / 5',
      history: ['15 Dec · B-018 · Dental', '29 Nov · B-004 · Dental'],
    },
    {
      id: 'cu-3',
      name: 'Rohan M.',
      initials: 'RM',
      phone: '+91 97XXX XXXXX',
      service: 'General',
      lastVisit: '14 Dec',
      daysAgo: 3,
      visits: 3,
      consent: 'Opted in',
      lastToken: 'A-026',
      rating: '4 / 5',
      history: ['14 Dec · A-026 · General', '02 Dec · A-008 · General'],
    },
    {
      id: 'cu-4',
      name: 'Walk-in',
      initials: 'WI',
      phone: 'Not recorded',
      service: 'General',
      lastVisit: '14 Dec',
      daysAgo: 3,
      visits: 1,
      consent: 'Anonymous',
      lastToken: 'A-025',
      rating: '—',
      history: ['14 Dec · A-025 · General'],
    },
    {
      id: 'cu-5',
      name: 'Priya D.',
      initials: 'PD',
      phone: '+91 99XXX XXXXX',
      service: 'Checkup',
      lastVisit: '13 Dec',
      daysAgo: 4,
      visits: 2,
      consent: 'Opted in',
      lastToken: 'C-009',
      rating: '5 / 5',
      history: ['13 Dec · C-009 · Checkup', '18 Nov · C-002 · Checkup'],
    },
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
        .get<CustomerRecord[]>('/customers')
        .then((res) => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            this.customers = res.data;
            this.selectedId = res.data[0].id;
          }
        })
        .catch(() => undefined);
    }
  }

  protected get filteredCustomers(): CustomerRecord[] {
    const query = this.searchQuery.trim().toLowerCase();
    const maxDays = this.selectedRange === 'Last 7 days' ? 7 : 365;

    return this.customers.filter((item) => {
      const matchesService = this.selectedService === 'All services' || item.service === this.selectedService;
      const matchesRange = item.daysAgo <= maxDays;
      const matchesQuery =
        !query || item.name.toLowerCase().includes(query) || item.lastToken.toLowerCase().includes(query);
      return matchesService && matchesRange && matchesQuery;
    });
  }

  protected get selectedCustomer(): CustomerRecord {
    return this.customers.find((item) => item.id === this.selectedId) ?? this.customers[0];
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected selectCustomer(id: string): void {
    this.selectedId = id;
    this.showHistory = false;
    this.exportMessage = '';
  }

  protected toggleHistory(): void {
    this.showHistory = !this.showHistory;
  }

  protected exportAllowedData(): void {
    const optedInCount = this.filteredCustomers.filter((c) => c.consent === 'Opted in').length;
    this.exportMessage = `Prepared ${optedInCount} opted-in customer records (contact details masked).`;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<{ count: number }>('/customers/export', {})
        .then((res) => {
          if (res.message) {
            this.exportMessage = res.message;
          }
        })
        .catch(() => undefined);
    }
  }
}
