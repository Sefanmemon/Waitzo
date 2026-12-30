import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  briefcaseOutline,
  calendarOutline,
  cardOutline,
  closeOutline,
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
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

interface ServiceItem {
  id: string;
  name: string;
  prefix: string;
  avgDuration: string;
  dailyLimit: number;
  status: 'Active' | 'Paused';
}

interface CounterItem {
  id: string;
  name: string;
  assignedService: string;
  assignedStaff: string;
  status: 'Online' | 'Offline';
}

@Component({
  selector: 'app-services-counters',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonModal,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
    WorkspaceShellComponent,
  ],
  templateUrl: './services-counters.page.html',
  styleUrls: ['./services-counters.page.scss'],
})
export class ServicesCountersPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'services';
  protected isAddModalOpen = false;

  protected services: ServiceItem[] = [
    {
      id: 'srv-1',
      name: 'General consultation',
      prefix: 'A',
      avgDuration: '8 min',
      dailyLimit: 100,
      status: 'Active',
    },
    {
      id: 'srv-2',
      name: 'Dental consultation',
      prefix: 'B',
      avgDuration: '12 min',
      dailyLimit: 30,
      status: 'Active',
    },
    {
      id: 'srv-3',
      name: 'Health checkup',
      prefix: 'C',
      avgDuration: '15 min',
      dailyLimit: 20,
      status: 'Paused',
    },
  ];

  protected counters: CounterItem[] = [
    {
      id: 'cnt-1',
      name: 'Counter 01',
      assignedService: 'General consultation',
      assignedStaff: 'Dr. A. Rao',
      status: 'Online',
    },
    {
      id: 'cnt-2',
      name: 'Counter 02',
      assignedService: 'Dental consultation',
      assignedStaff: 'Dr. N. Shah',
      status: 'Online',
    },
    {
      id: 'cnt-3',
      name: 'Counter 03',
      assignedService: 'Health checkup',
      assignedStaff: 'Unassigned',
      status: 'Offline',
    },
  ];

  protected readonly serviceForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    prefix: ['D', [Validators.required]],
    avgDuration: ['10 min', [Validators.required]],
    dailyLimit: [40, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    addIcons({
      addOutline,
      briefcaseOutline,
      calendarOutline,
      cardOutline,
      closeOutline,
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
        .get<{ services: ServiceItem[]; counters: CounterItem[] }>('/services-counters')
        .then((res) => {
          if (Array.isArray(res.data?.services) && res.data.services.length > 0) {
            this.services = res.data.services;
          }
          if (Array.isArray(res.data?.counters) && res.data.counters.length > 0) {
            this.counters = res.data.counters;
          }
        })
        .catch(() => undefined);
    }
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected toggleServiceStatus(id: string): void {
    this.services = this.services.map((item) =>
      item.id === id ? { ...item, status: item.status === 'Active' ? 'Paused' : 'Active' } : item,
    );
    if (this.api && getStoredAuthToken()) {
      void this.api.patch(`/services-counters/services/${id}/toggle`, {}).catch(() => undefined);
    }
  }

  protected toggleCounterStatus(id: string): void {
    this.counters = this.counters.map((item) =>
      item.id === id ? { ...item, status: item.status === 'Online' ? 'Offline' : 'Online' } : item,
    );
    if (this.api && getStoredAuthToken()) {
      void this.api.patch(`/services-counters/counters/${id}/toggle`, {}).catch(() => undefined);
    }
  }

  protected openAddModal(): void {
    this.serviceForm.reset({ name: '', prefix: 'D', avgDuration: '10 min', dailyLimit: 40 });
    this.isAddModalOpen = true;
  }

  protected closeAddModal(): void {
    this.isAddModalOpen = false;
  }

  protected isNameInvalid(): boolean {
    return isControlInvalid(this.serviceForm.get('name'));
  }

  protected nameError(): string {
    if (!this.isNameInvalid()) {
      return '';
    }
    return getControlError(this.serviceForm.get('name'), 'businessName').replace('Business name', 'Service name');
  }

  protected saveService(): void {
    if (this.serviceForm.invalid) {
      this.serviceForm.markAllAsTouched();
      return;
    }

    const { name, prefix, avgDuration, dailyLimit } = this.serviceForm.getRawValue();
    const tempId = `srv-${Date.now()}`;
    const payload = {
      name: name.trim(),
      prefix: prefix.trim().toUpperCase().slice(0, 2) || 'D',
      avgDuration: avgDuration.trim() || '10 min',
      dailyLimit: Number(dailyLimit) || 40,
    };
    this.services = [...this.services, { id: tempId, ...payload, status: 'Active' }];
    this.isAddModalOpen = false;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<ServiceItem>('/services-counters/services', payload)
        .then((res) => {
          if (res.data) {
            this.services = this.services.map((s) => (s.id === tempId ? res.data : s));
          }
        })
        .catch(() => undefined);
    }
  }
}
