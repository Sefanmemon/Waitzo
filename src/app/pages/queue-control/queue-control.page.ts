import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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

import {
  BUSINESS_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { QueueStoreService, type ServiceQueueState } from '../../shared/services/queue-store.service';

@Component({
  selector: 'app-queue-control',
  standalone: true,
  imports: [IonButton, RouterLink, WorkspaceShellComponent],
  templateUrl: './queue-control.page.html',
  styleUrls: ['./queue-control.page.scss'],
})
export class QueueControlPage {
  protected readonly store = inject(QueueStoreService);
  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'live-queue';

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
  }

  protected get services(): ServiceQueueState[] {
    return this.store.services;
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected toggleIntake(id: ServiceQueueState['id']): void {
    this.store.toggleIntake(id);
  }
}
