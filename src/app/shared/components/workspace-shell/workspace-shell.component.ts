import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonMenu,
  IonMenuButton,
  IonSplitPane,
  IonToolbar,
  MenuController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';

import { AuthService } from '../../../core/auth/auth.service';
import { WaitzoLogoComponent } from '../waitzo-logo/waitzo-logo.component';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
}

export const CLINIC_NAV_ITEMS: WorkspaceNavItem[] = [
  { id: 'live-queue', label: 'Live queue', icon: 'layers-outline', route: '/live-queue' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar-outline', route: '/appointments' },
  { id: 'customers', label: 'Customers', icon: 'people-outline', route: '/customers' },
  { id: 'history', label: 'History', icon: 'time-outline', route: '/customers' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline', route: '/settings' },
];

export const BUSINESS_NAV_ITEMS: WorkspaceNavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'grid-outline', route: '/overview' },
  { id: 'live-queue', label: 'Live queue', icon: 'layers-outline', route: '/queue-control' },
  { id: 'appointments', label: 'Appointments', icon: 'calendar-outline', route: '/appointments' },
  { id: 'customers', label: 'Customers', icon: 'people-outline', route: '/customers' },
  { id: 'branches', label: 'Branches', icon: 'git-branch-outline', route: '/branches' },
  {
    id: 'services',
    label: 'Services & counters',
    icon: 'briefcase-outline',
    route: '/services-counters',
  },
  { id: 'staff', label: 'Staff & roles', icon: 'person-add-outline', route: '/staff-roles' },
  { id: 'tv-qr', label: 'TV & QR', icon: 'tv-outline', route: '/tv-qr' },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: 'notifications-outline',
    route: '/notifications',
  },
  { id: 'reports', label: 'Reports', icon: 'stats-chart-outline', route: '/reports' },
  { id: 'subscription', label: 'Subscription', icon: 'card-outline', route: '/subscription' },
  { id: 'settings', label: 'Settings', icon: 'settings-outline', route: '/settings' },
];

@Component({
  selector: 'app-workspace-shell',
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    IonIcon,
    IonMenu,
    IonMenuButton,
    IonSplitPane,
    IonToolbar,
    RouterLink,
    WaitzoLogoComponent,
  ],
  templateUrl: './workspace-shell.component.html',
  styleUrls: ['./workspace-shell.component.scss'],
})
export class WorkspaceShellComponent {
  private readonly authService = inject(AuthService);
  private readonly menuCtrl = inject(MenuController);

  @Input({ required: true }) contentId!: string;
  @Input({ required: true }) workspaceLabel!: string;
  @Input({ required: true }) branchTitle!: string;
  @Input({ required: true }) navItems: WorkspaceNavItem[] = [];
  @Input({ required: true }) activeNavId!: string;
  @Input() userInitials = 'AR';
  @Input() userName = 'Alex R.';
  @Input() userRole = 'Business';
  @Input() statusText = 'System online';

  @Output() navSelected = new EventEmitter<string>();

  constructor() {
    addIcons({ logOutOutline });
  }

  protected get activeUserName(): string {
    return this.authService.user()?.name ?? this.userName;
  }

  protected get activeUserInitials(): string {
    return this.authService.user()?.initials ?? this.userInitials;
  }

  protected selectNav(id: string): void {
    this.navSelected.emit(id);
  }

  protected async signOut(): Promise<void> {
    await this.menuCtrl.close(this.contentId + '-menu');
    this.authService.logout();
  }
}
