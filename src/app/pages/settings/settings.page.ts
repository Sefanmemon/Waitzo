import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonCheckbox, IonInput } from '@ionic/angular';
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

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [IonButton, IonCheckbox, IonInput, ReactiveFormsModule, WorkspaceShellComponent],
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'settings';
  protected saveFeedback = '';
  protected showAuditLog = false;

  protected auditEntries = [
    'Today, 10:42 AM \u2014 Alex R. updated no-show grace period to 5 minutes',
    'Yesterday, 04:15 PM \u2014 Maya Shah enabled optional customer feedback',
    '12 Dec 2026 \u2014 Alex R. set token retention policy to 90 days',
  ];

  protected readonly settingsForm = this.fb.nonNullable.group({
    displayName: ['Waitzo Clinic', [Validators.required]],
    defaultLanguage: ['English', [Validators.required]],
    primaryColor: ['#145EE5', [Validators.required]],
    showAttribution: [true],
    allowLanguageSelection: [true],
    tokenRetention: ['90 days', [Validators.required]],
    gracePeriod: ['5 minutes', [Validators.required]],
    requireOverrideReason: [true],
    allowAnonymousWalkIns: [true],
    collectFeedback: [true],
  });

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
        .get<{ settings: Record<string, unknown>; auditEntries: string[] }>('/workspace')
        .then((res) => {
          if (res.data?.settings) {
            this.settingsForm.patchValue(res.data.settings);
          }
          if (Array.isArray(res.data?.auditEntries) && res.data.auditEntries.length > 0) {
            this.auditEntries = res.data.auditEntries;
          }
        })
        .catch(() => undefined);
    }
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected saveChanges(): void {
    if (this.settingsForm.invalid) {
      this.settingsForm.markAllAsTouched();
      return;
    }

    const payload = this.settingsForm.getRawValue();
    this.saveFeedback = `Workspace settings saved for ${payload.displayName} (Main branch).`;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .put('/workspace/settings', payload)
        .then((res) => {
          if (res.message) {
            this.saveFeedback = res.message;
          }
        })
        .catch(() => undefined);
    }
  }

  protected uploadLogo(): void {
    this.saveFeedback = 'Brand logo uploader ready for Main branch.';
  }

  protected toggleAuditLog(): void {
    this.showAuditLog = !this.showAuditLog;
  }
}
