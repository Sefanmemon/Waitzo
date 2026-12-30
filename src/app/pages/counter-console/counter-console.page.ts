import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, layersOutline, peopleOutline, settingsOutline, timeOutline } from 'ionicons/icons';

import {
  CLINIC_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { type LiveQueueRow, QueueStoreService } from '../../shared/services/queue-store.service';

@Component({
  selector: 'app-counter-console',
  standalone: true,
  imports: [IonButton, RouterLink, WorkspaceShellComponent],
  templateUrl: './counter-console.page.html',
  styleUrls: ['./counter-console.page.scss'],
})
export class CounterConsolePage {
  protected readonly store = inject(QueueStoreService);
  protected readonly navItems = CLINIC_NAV_ITEMS;
  protected activeNavId = 'live-queue';

  protected statusLabel = 'In service';
  protected actionFeedback = '';

  constructor() {
    addIcons({
      calendarOutline,
      layersOutline,
      peopleOutline,
      settingsOutline,
      timeOutline,
    });
  }

  protected get upNext(): LiveQueueRow[] {
    return this.store.queueRows.filter((row) => row.counter === 'Counter 01');
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected completeService(): void {
    this.statusLabel = 'In service';
    this.actionFeedback = this.store.completeCurrentService();
  }

  protected recallCustomer(): void {
    this.actionFeedback = this.store.recallCurrentToken();
  }

  protected transferCustomer(): void {
    this.actionFeedback = this.store.transferCurrentToken();
  }

  protected markNoShow(): void {
    this.statusLabel = 'In service';
    this.actionFeedback = this.store.markNoShow();
  }
}
