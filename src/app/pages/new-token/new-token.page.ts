import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonCheckbox, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, layersOutline, peopleOutline, settingsOutline, timeOutline } from 'ionicons/icons';

import {
  CLINIC_NAV_ITEMS,
  WorkspaceShellComponent,
} from '../../shared/components/workspace-shell/workspace-shell.component';
import { QueueStoreService } from '../../shared/services/queue-store.service';

@Component({
  selector: 'app-new-token',
  standalone: true,
  imports: [IonButton, IonCheckbox, IonInput, ReactiveFormsModule, RouterLink, WorkspaceShellComponent],
  templateUrl: './new-token.page.html',
  styleUrls: ['./new-token.page.scss'],
})
export class NewTokenPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly store = inject(QueueStoreService);

  protected readonly navItems = CLINIC_NAV_ITEMS;
  protected activeNavId = 'live-queue';
  protected createdToken = '';

  protected readonly form = this.fb.nonNullable.group({
    service: ['General consultation'],
    customerName: [''],
    mobile: [''],
    priority: ['Normal'],
    sendWhatsapp: [false],
    printAfter: [true],
  });

  constructor() {
    addIcons({
      calendarOutline,
      layersOutline,
      peopleOutline,
      settingsOutline,
      timeOutline,
    });
  }

  protected get selectedService(): string {
    return this.form.controls.service.value;
  }

  protected get previewMeta(): { waiting: number; wait: string; nextNumber: string } {
    return this.store.getPreviewForService(this.selectedService);
  }

  protected get tokenStatus(): string {
    return this.createdToken ? `Created (${this.createdToken})` : 'Not yet created';
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected generateToken(): void {
    const { customerName, mobile, priority, sendWhatsapp, printAfter } = this.form.getRawValue();
    this.createdToken = this.store.createWalkInToken(this.selectedService, customerName, {
      mobile,
      priority,
      sendWhatsapp,
      printAfter,
    });
  }

  protected cancel(): void {
    void this.router.navigate(['/live-queue']);
  }
}
