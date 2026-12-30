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

interface TeamMember {
  id: string;
  name: string;
  role: string;
  branchAccess: string;
  lastActive: string;
  status: 'Active' | 'Invited';
}

@Component({
  selector: 'app-staff-roles',
  standalone: true,
  imports: [IonButton, IonIcon, IonInput, ReactiveFormsModule, WorkspaceShellComponent],
  templateUrl: './staff-roles.page.html',
  styleUrls: ['./staff-roles.page.scss'],
})
export class StaffRolesPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  @ViewChild('emailInput') private emailInput?: IonInput;

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'staff';
  protected inviteCountOffset = 1;
  protected inviteFeedback = '';

  protected members: TeamMember[] = [
    {
      id: 'm-1',
      name: 'Alex Rao',
      role: 'Owner',
      branchAccess: 'All branches',
      lastActive: 'Just now',
      status: 'Active',
    },
    {
      id: 'm-2',
      name: 'Maya Shah',
      role: 'Manager',
      branchAccess: 'Main branch',
      lastActive: 'Today',
      status: 'Active',
    },
    {
      id: 'm-3',
      name: 'Riya Patel',
      role: 'Receptionist',
      branchAccess: 'Main branch',
      lastActive: 'Today',
      status: 'Active',
    },
    {
      id: 'm-4',
      name: 'Dr. A. Rao',
      role: 'Counter staff',
      branchAccess: 'Main branch',
      lastActive: 'Today',
      status: 'Active',
    },
  ];

  protected readonly inviteForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    role: ['Receptionist'],
    branch: ['Main branch'],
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
        .get<TeamMember[]>('/staff')
        .then((res) => {
          if (Array.isArray(res.data) && res.data.length > 0) {
            this.members = res.data;
          }
        })
        .catch(() => undefined);
    }
  }

  protected get totalMembers(): number {
    return this.members.length + this.inviteCountOffset;
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected focusInvite(): void {
    void this.emailInput?.setFocus();
  }

  protected isEmailInvalid(): boolean {
    return isControlInvalid(this.inviteForm.get('email'));
  }

  protected emailError(): string {
    return getControlError(this.inviteForm.get('email'), 'email');
  }

  protected sendInvitation(): void {
    if (this.inviteForm.invalid) {
      this.inviteForm.markAllAsTouched();
      this.inviteFeedback = '';
      return;
    }

    const { email, role, branch } = this.inviteForm.getRawValue();
    const localName =
      email
        .split('@')[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ') || email;

    const tempId = `m-${Date.now()}`;
    this.members = [
      ...this.members,
      {
        id: tempId,
        name: localName,
        role,
        branchAccess: branch,
        lastActive: 'Pending',
        status: 'Invited',
      },
    ];
    this.inviteFeedback = `Invitation prepared for ${email.trim()} (${role}).`;
    this.inviteForm.reset({ email: '', role, branch });

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<TeamMember>('/staff/invite', { email: email.trim(), role, branch })
        .then((res) => {
          if (res.data) {
            this.members = this.members.map((m) => (m.id === tempId ? res.data : m));
          }
        })
        .catch(() => undefined);
    }
  }
}
