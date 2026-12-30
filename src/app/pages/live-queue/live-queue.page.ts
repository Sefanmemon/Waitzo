import { Component, type OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addOutline,
  calendarOutline,
  layersOutline,
  peopleOutline,
  settingsOutline,
  timeOutline,
} from 'ionicons/icons';

import {
  CLINIC_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { type LiveQueueRow, QueueStoreService } from '../../shared/services/queue-store.service';

@Component({
  selector: 'app-live-queue',
  standalone: true,
  imports: [FormsModule, IonButton, IonIcon, RouterLink, WorkspaceShellComponent],
  templateUrl: './live-queue.page.html',
  styleUrls: ['./live-queue.page.scss'],
})
export class LiveQueuePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(QueueStoreService);

  protected activeNavId = 'live-queue';
  protected selectedService = 'All services';
  protected selectedStatus = 'Waiting';
  protected selectedCounter = 'All counters';
  protected searchQuery = '';

  protected counterFeedback = '';
  protected showMoreActions = false;

  protected readonly navItems = CLINIC_NAV_ITEMS;

  constructor() {
    addIcons({
      addOutline,
      calendarOutline,
      layersOutline,
      peopleOutline,
      settingsOutline,
      timeOutline,
    });
  }

  ngOnInit(): void {
    const service = this.route.snapshot.queryParamMap.get('service');
    if (service === 'General' || service === 'Dental' || service === 'Checkup') {
      this.selectedService = service;
    }
    void this.store.syncFromBackend(true);
  }

  protected get filteredRows(): LiveQueueRow[] {
    const query = this.searchQuery.trim().toLowerCase();

    return this.store.queueRows.filter((row) => {
      const matchesService = this.selectedService === 'All services' || row.service === this.selectedService;
      const matchesStatus = this.selectedStatus === 'All statuses' || row.status === this.selectedStatus;
      const matchesCounter = this.selectedCounter === 'All counters' || row.counter === this.selectedCounter;
      const matchesQuery =
        !query || row.token.toLowerCase().includes(query) || row.customer.toLowerCase().includes(query);

      return matchesService && matchesStatus && matchesCounter && matchesQuery;
    });
  }

  protected get formattedServingCount(): string {
    return String(this.store.servingCount).padStart(2, '0');
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected completeService(): void {
    this.counterFeedback = this.store.completeCurrentService();
    this.showMoreActions = false;
  }

  protected recallToken(): void {
    this.counterFeedback = this.store.recallCurrentToken();
  }

  protected toggleMoreActions(): void {
    this.showMoreActions = !this.showMoreActions;
  }

  protected resetElapsed(): void {
    this.counterFeedback = this.store.resetElapsed();
    this.showMoreActions = false;
  }
}
