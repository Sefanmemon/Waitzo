import { Component, Input, inject } from '@angular/core';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  checkmarkCircleOutline,
  chatboxEllipsesOutline,
  layersOutline,
  qrCodeOutline,
  swapHorizontalOutline,
  timeOutline,
} from 'ionicons/icons';

import {
  CUSTOMER_LANGUAGES,
  type CustomerLang,
  CustomerI18nService,
} from '../../../pages/customer/customer-i18n.service';
import { WorkspaceShellComponent, type WorkspaceNavItem } from '../workspace-shell/workspace-shell.component';

@Component({
  selector: 'app-customer-shell',
  standalone: true,
  imports: [WorkspaceShellComponent],
  templateUrl: './customer-shell.component.html',
  styleUrls: ['./customer-shell.component.scss'],
})
export class CustomerShellComponent {
  protected readonly i18n = inject(CustomerI18nService);
  protected readonly languages = CUSTOMER_LANGUAGES;

  @Input({ required: true }) activeTab!: 'join' | 'services' | 'track' | 'book' | 'checkin' | 'reschedule' | 'feedback';

  constructor() {
    addIcons({
      calendarOutline,
      checkmarkCircleOutline,
      chatboxEllipsesOutline,
      layersOutline,
      qrCodeOutline,
      swapHorizontalOutline,
      timeOutline,
    });
  }

  protected get navItems(): WorkspaceNavItem[] {
    return [
      { id: 'join', label: this.i18n.t('navJoin'), icon: 'qr-code-outline', route: '/customer' },
      { id: 'services', label: this.i18n.t('navServices'), icon: 'layers-outline', route: '/customer/services' },
      { id: 'track', label: this.i18n.t('navTrack'), icon: 'time-outline', route: '/customer/status' },
      { id: 'book', label: this.i18n.t('navBook'), icon: 'calendar-outline', route: '/customer/book' },
      {
        id: 'checkin',
        label: this.i18n.t('navCheckin'),
        icon: 'checkmark-circle-outline',
        route: '/customer/check-in',
      },
      {
        id: 'reschedule',
        label: this.i18n.t('navReschedule'),
        icon: 'swap-horizontal-outline',
        route: '/customer/reschedule',
      },
      {
        id: 'feedback',
        label: this.i18n.t('navFeedback'),
        icon: 'chatbox-ellipses-outline',
        route: '/customer/feedback',
      },
    ];
  }

  protected onLanguageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.i18n.setLanguage(select.value as CustomerLang);
  }
}
