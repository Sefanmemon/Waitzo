import { Component, inject } from '@angular/core';
import { FormBuilder, type FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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

interface BranchItem {
  id: string;
  name: string;
  location: string;
  status: 'Open' | 'Closed';
  hours: string;
  saturdayHours: string;
  sundayHours: string;
  timezone: string;
}

interface HolidayException {
  id: string;
  date: string;
  hours: string;
}

@Component({
  selector: 'app-branches',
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
  templateUrl: './branches.page.html',
  styleUrls: ['./branches.page.scss'],
})
export class BranchesPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'branches';
  protected selectedBranchId = 'main';
  protected activeModal: 'branch' | 'holiday' | null = null;
  protected editingBranchId: string | null = null;

  protected branches: BranchItem[] = [
    {
      id: 'main',
      name: 'Main branch',
      location: 'Ahmedabad, Gujarat',
      status: 'Open',
      hours: '09:00 AM \u2013 07:00 PM',
      saturdayHours: '09:00 AM \u2013 02:00 PM',
      sundayHours: 'Closed',
      timezone: 'Asia/Kolkata',
    },
    {
      id: 'west',
      name: 'West branch',
      location: 'Satellite, Ahmedabad',
      status: 'Open',
      hours: '09:00 AM \u2013 07:00 PM',
      saturdayHours: '09:00 AM \u2013 02:00 PM',
      sundayHours: 'Closed',
      timezone: 'Asia/Kolkata',
    },
    {
      id: 'east',
      name: 'East branch',
      location: 'Maninagar, Ahmedabad',
      status: 'Closed',
      hours: '09:00 AM \u2013 07:00 PM',
      saturdayHours: 'Closed',
      sundayHours: 'Closed',
      timezone: 'Asia/Kolkata',
    },
  ];

  protected holidays: HolidayException[] = [
    { id: 'h-1', date: '25 Dec', hours: 'Closed' },
    { id: 'h-2', date: '01 Jan', hours: '10 AM \u2013 2 PM' },
  ];

  protected readonly branchForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    location: ['', [Validators.required, Validators.minLength(2)]],
    hours: ['09:00 AM \u2013 07:00 PM', [Validators.required]],
    status: ['Open' as 'Open' | 'Closed'],
  });

  protected readonly holidayForm = this.fb.nonNullable.group({
    date: ['', [Validators.required, Validators.minLength(2)]],
    hours: ['Closed', [Validators.required]],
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
        .get<{ branches: BranchItem[]; holidays: HolidayException[] }>('/branches')
        .then((res) => {
          if (Array.isArray(res.data?.branches) && res.data.branches.length > 0) {
            this.branches = res.data.branches;
            this.selectedBranchId = res.data.branches[0].id;
          }
          if (Array.isArray(res.data?.holidays)) {
            this.holidays = res.data.holidays;
          }
        })
        .catch(() => undefined);
    }
  }

  protected get selectedBranch(): BranchItem {
    return this.branches.find((b) => b.id === this.selectedBranchId) ?? this.branches[0];
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected openBranchModal(branch?: BranchItem): void {
    this.editingBranchId = branch?.id ?? null;
    if (branch) {
      this.selectedBranchId = branch.id;
      this.branchForm.reset({
        name: branch.name,
        location: branch.location,
        hours: branch.hours,
        status: branch.status,
      });
    } else {
      this.branchForm.reset({
        name: '',
        location: '',
        hours: '09:00 AM \u2013 07:00 PM',
        status: 'Open',
      });
    }
    this.activeModal = 'branch';
  }

  protected openHolidayModal(): void {
    this.holidayForm.reset({ date: '', hours: 'Closed' });
    this.activeModal = 'holiday';
  }

  protected closeModal(): void {
    this.activeModal = null;
  }

  protected isInvalid(form: 'branch' | 'holiday', field: string): boolean {
    const group: FormGroup = form === 'branch' ? this.branchForm : this.holidayForm;
    return isControlInvalid(group.get(field));
  }

  protected fieldError(form: 'branch' | 'holiday', field: string, label: string): string {
    if (!this.isInvalid(form, field)) {
      return '';
    }
    const group: FormGroup = form === 'branch' ? this.branchForm : this.holidayForm;
    return getControlError(group.get(field), 'businessName').replace('Business name', label);
  }

  protected saveBranch(): void {
    if (this.branchForm.invalid) {
      this.branchForm.markAllAsTouched();
      return;
    }

    const { name, location, hours, status } = this.branchForm.getRawValue();
    if (this.editingBranchId) {
      const targetId = this.editingBranchId;
      this.branches = this.branches.map((item) =>
        item.id === targetId
          ? { ...item, name: name.trim(), location: location.trim(), hours: hours.trim(), status }
          : item,
      );
      if (this.api && getStoredAuthToken()) {
        void this.api
          .put(`/branches/${targetId}`, { name: name.trim(), location: location.trim(), hours: hours.trim(), status })
          .catch(() => undefined);
      }
    } else {
      const id = `branch-${Date.now()}`;
      this.branches = [
        ...this.branches,
        {
          id,
          name: name.trim(),
          location: location.trim(),
          status,
          hours: hours.trim(),
          saturdayHours: '09:00 AM \u2013 02:00 PM',
          sundayHours: 'Closed',
          timezone: 'Asia/Kolkata',
        },
      ];
      this.selectedBranchId = id;
      if (this.api && getStoredAuthToken()) {
        void this.api
          .post<BranchItem>('/branches', { name: name.trim(), location: location.trim(), hours: hours.trim(), status })
          .then((res) => {
            if (res.data) {
              this.branches = this.branches.map((b) => (b.id === id ? res.data : b));
              this.selectedBranchId = res.data.id;
            }
          })
          .catch(() => undefined);
      }
    }
    this.closeModal();
  }

  protected saveHoliday(): void {
    if (this.holidayForm.invalid) {
      this.holidayForm.markAllAsTouched();
      return;
    }

    const { date, hours } = this.holidayForm.getRawValue();
    const tempId = `h-${Date.now()}`;
    this.holidays = [...this.holidays, { id: tempId, date: date.trim(), hours: hours.trim() }];
    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<HolidayException>(`/branches/${this.selectedBranchId}/holidays`, {
          date: date.trim(),
          hours: hours.trim(),
        })
        .then((res) => {
          if (res.data) {
            this.holidays = this.holidays.map((h) => (h.id === tempId ? res.data : h));
          }
        })
        .catch(() => undefined);
    }
    this.closeModal();
  }
}
