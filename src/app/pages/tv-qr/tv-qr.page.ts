import { Component, ViewChild, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonIcon, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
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
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

interface PairedDevice {
  id: string;
  name: string;
  type: 'TV display' | 'Kiosk';
  lastSeen: string;
  status: 'Online' | 'Offline';
}

@Component({
  selector: 'app-tv-qr',
  standalone: true,
  imports: [IonButton, IonIcon, IonInput, ReactiveFormsModule, WorkspaceShellComponent],
  templateUrl: './tv-qr.page.html',
  styleUrls: ['./tv-qr.page.scss'],
})
export class TvQrPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  @ViewChild('pairingInput') private pairingInput?: IonInput;

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'tv-qr';
  protected posterMessage = '';
  protected pairingMessage = '';

  protected devices: PairedDevice[] = [
    {
      id: 'dev-1',
      name: 'Reception TV',
      type: 'TV display',
      lastSeen: 'Just now',
      status: 'Online',
    },
    {
      id: 'dev-2',
      name: 'Entry kiosk',
      type: 'Kiosk',
      lastSeen: '2 min ago',
      status: 'Online',
    },
    {
      id: 'dev-3',
      name: 'Waiting room TV',
      type: 'TV display',
      lastSeen: 'Yesterday',
      status: 'Offline',
    },
  ];

  protected readonly pairForm = this.fb.nonNullable.group({
    code: ['WZ - 8421', [Validators.required, Validators.minLength(4)]],
  });

  constructor() {
    addIcons({
      addOutline,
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
        .get<{ devices: PairedDevice[] }>('/devices')
        .then((res) => {
          if (Array.isArray(res.data?.devices) && res.data.devices.length > 0) {
            this.devices = res.data.devices;
          }
        })
        .catch(() => undefined);
    }
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected focusPairing(): void {
    void this.pairingInput?.setFocus();
  }

  protected downloadPoster(): void {
    this.posterMessage = 'Printable poster prepared for Main branch.';
  }

  protected copyPublicLink(): void {
    const publicUrl = 'https://waitzo.app/join/main-branch';
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(publicUrl).catch(() => undefined);
    }
    this.posterMessage = 'Public queue link copied.';
  }

  protected isCodeInvalid(): boolean {
    return isControlInvalid(this.pairForm.get('code'));
  }

  protected codeError(): string {
    if (!this.isCodeInvalid()) {
      return '';
    }
    return getControlError(this.pairForm.get('code'), 'businessName').replace('Business name', 'Pairing code');
  }

  protected pairDevice(): void {
    if (this.pairForm.invalid) {
      this.pairForm.markAllAsTouched();
      this.pairingMessage = '';
      return;
    }

    const code = this.pairForm.controls.code.value.trim().toUpperCase();
    const tempId = `dev-${Date.now()}`;
    this.devices = [
      {
        id: tempId,
        name: `Lobby display (${code})`,
        type: 'TV display',
        lastSeen: 'Just now',
        status: 'Online',
      },
      ...this.devices,
    ];
    this.pairingMessage = `Display paired using code ${code}.`;
    this.pairForm.reset({ code: '' });

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<PairedDevice>('/devices/pair', { code })
        .then((res) => {
          if (res.data) {
            this.devices = this.devices.map((d) => (d.id === tempId ? res.data : d));
          }
        })
        .catch(() => undefined);
    }
  }

  protected toggleDeviceStatus(id: string): void {
    this.devices = this.devices.map((item) =>
      item.id === id
        ? {
            ...item,
            status: item.status === 'Online' ? 'Offline' : 'Online',
            lastSeen: item.status === 'Offline' ? 'Just now' : item.lastSeen,
          }
        : item,
    );
    if (this.api && getStoredAuthToken()) {
      void this.api.patch(`/devices/${id}/toggle`, {}).catch(() => undefined);
    }
  }
}
