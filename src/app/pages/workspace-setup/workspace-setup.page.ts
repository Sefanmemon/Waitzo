import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonIcon, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  briefcaseOutline,
  calendarOutline,
  cardOutline,
  checkmarkOutline,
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

import {
  BUSINESS_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { ApiService } from '../../shared/services/api.service';
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

interface SetupStep {
  number: number;
  title: string;
  statusText: string;
  state: 'done' | 'active' | 'pending';
}

interface WorkingDay {
  code: string;
  name: string;
  selected: boolean;
}

interface NavigationState {
  businessName?: string;
  email?: string;
}

@Component({
  selector: 'app-workspace-setup',
  standalone: true,
  imports: [IonButton, IonIcon, IonInput, ReactiveFormsModule, WorkspaceShellComponent],
  templateUrl: './workspace-setup.page.html',
  styleUrls: ['./workspace-setup.page.scss'],
})
export class WorkspaceSetupPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly workspaceLabel: string;
  protected readonly userName: string;
  protected readonly userInitials: string;
  protected activeNavId = 'settings';
  protected saveMessage = '';

  protected readonly navItems = BUSINESS_NAV_ITEMS;

  protected steps: SetupStep[] = [
    { number: 1, title: 'Business type', statusText: 'Clinic', state: 'done' },
    { number: 2, title: 'Branch details', statusText: 'In progress', state: 'active' },
    { number: 3, title: 'Services & counters', statusText: 'Next', state: 'pending' },
    { number: 4, title: 'Invite staff', statusText: 'Next', state: 'pending' },
    { number: 5, title: 'QR & TV setup', statusText: 'Next', state: 'pending' },
  ];

  protected workingDays: WorkingDay[] = [
    { code: 'M', name: 'Monday', selected: true },
    { code: 'T', name: 'Tuesday', selected: true },
    { code: 'W', name: 'Wednesday', selected: true },
    { code: 'T', name: 'Thursday', selected: true },
    { code: 'F', name: 'Friday', selected: true },
    { code: 'S', name: 'Saturday', selected: true },
    { code: 'S', name: 'Sunday', selected: false },
  ];

  protected readonly branchForm = this.fb.nonNullable.group({
    branchName: ['Main branch', [Validators.required, Validators.minLength(2)]],
    timezone: ['Asia/Kolkata', [Validators.required]],
    address: ['Ahmedabad, Gujarat', [Validators.required, Validators.minLength(3)]],
    opensAt: ['09:00 AM', [Validators.required]],
    closesAt: ['07:00 PM', [Validators.required]],
  });

  constructor() {
    addIcons({
      briefcaseOutline,
      calendarOutline,
      cardOutline,
      checkmarkOutline,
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

    const navState = (this.router.currentNavigation()?.extras.state ?? history.state ?? {}) as NavigationState;

    const business = navState.businessName?.trim();
    this.workspaceLabel = business ? business.toUpperCase() : 'WAITZO CLINIC';

    const emailLocal = navState.email?.split('@')[0]?.trim();
    if (emailLocal) {
      const formatted = emailLocal
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
      this.userName = formatted || 'Alex R.';
      const parts = this.userName.split(' ');
      this.userInitials =
        parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : this.userName.slice(0, 2).toUpperCase();
    } else {
      this.userName = 'Alex R.';
      this.userInitials = 'AR';
    }
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected toggleDay(index: number): void {
    this.workingDays = this.workingDays.map((day, idx) => (idx === index ? { ...day, selected: !day.selected } : day));
  }

  protected isInvalid(field: 'branchName' | 'timezone' | 'address' | 'opensAt' | 'closesAt'): boolean {
    return isControlInvalid(this.branchForm.get(field));
  }

  protected errorFor(field: 'branchName' | 'timezone' | 'address' | 'opensAt' | 'closesAt'): string {
    return getControlError(this.branchForm.get(field), field);
  }

  protected saveBranch(): void {
    if (this.branchForm.invalid) {
      this.branchForm.markAllAsTouched();
      this.saveMessage = '';
      return;
    }

    const activeDays = this.workingDays
      .filter((day) => day.selected)
      .map((day) => day.name.slice(0, 3))
      .join(', ');

    this.steps = this.steps.map((step) => {
      if (step.number === 2) {
        return { ...step, statusText: 'Saved', state: 'done' };
      }
      if (step.number === 3) {
        return { ...step, statusText: 'Ready', state: 'active' };
      }
      return step;
    });

    const branchName = this.branchForm.controls.branchName.value.trim();
    this.saveMessage = activeDays ? `${branchName} saved (${activeDays}).` : `${branchName} saved.`;

    if (this.api) {
      const { timezone, address, opensAt, closesAt } = this.branchForm.getRawValue();
      void this.api
        .put('/workspace/setup/branch', {
          branchName,
          timezone,
          address,
          opensAt,
          closesAt,
          workingDays: this.workingDays,
        })
        .catch(() => undefined);
    }
  }
}
