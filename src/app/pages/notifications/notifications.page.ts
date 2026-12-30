import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonCheckbox,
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

interface MessageTemplate {
  id: string;
  title: string;
  language: string;
  status: 'Approved' | 'Pending';
  preview: string;
  timestamp: string;
  trigger: string;
  enabled: boolean;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonCheckbox,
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
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
})
export class NotificationsPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService, { optional: true });

  protected readonly navItems = BUSINESS_NAV_ITEMS;
  protected activeNavId = 'notifications';
  protected selectedId = 'tpl-called';
  protected showLogs = false;
  protected saveFeedback = '';
  protected isModalOpen = false;

  protected deliveryLogs = [
    '10:42 AM · A-024 · Token called · Delivered',
    '10:36 AM · A-023 · Turn approaching · Delivered',
    '10:15 AM · B-018 · Token confirmed · Delivered',
  ];

  protected templates: MessageTemplate[] = [
    {
      id: 'tpl-confirmed',
      title: 'Token confirmed',
      language: 'English',
      status: 'Approved',
      preview: 'Your Waitzo token A-024 is confirmed for General consultation. Estimated wait is 14 minutes.',
      timestamp: '10:15 AM',
      trigger: 'When token is created',
      enabled: true,
    },
    {
      id: 'tpl-approaching',
      title: 'Turn approaching',
      language: 'English',
      status: 'Approved',
      preview: 'Your turn for token A-024 is approaching soon. Please stay near the waiting area.',
      timestamp: '10:36 AM',
      trigger: 'When 2 tokens remain ahead',
      enabled: true,
    },
    {
      id: 'tpl-called',
      title: 'Token called',
      language: 'English',
      status: 'Approved',
      preview: 'Your token A-024 has been called. Please proceed to Counter 01. Thank you for your patience.',
      timestamp: '10:42 AM',
      trigger: 'When token is called',
      enabled: true,
    },
    {
      id: 'tpl-reminder',
      title: 'Appointment reminder',
      language: 'English',
      status: 'Pending',
      preview: 'Reminder: You have an appointment at Main branch today at 10:00 AM.',
      timestamp: '09:00 AM',
      trigger: '1 hour before appointment',
      enabled: false,
    },
  ];

  protected readonly previewForm = this.fb.nonNullable.group({
    enabled: [true],
    trigger: ['When token is called', [Validators.required]],
  });

  protected readonly createForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    trigger: ['When service completes', [Validators.required]],
    preview: ['Thank you for visiting Main branch today.', [Validators.required]],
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
        .get<{ templates: MessageTemplate[]; deliveryLogs: string[] }>('/notifications')
        .then((res) => {
          if (Array.isArray(res.data?.templates) && res.data.templates.length > 0) {
            this.templates = res.data.templates;
            this.selectedId = res.data.templates[2]?.id ?? res.data.templates[0].id;
            this.previewForm.reset({
              enabled: this.selectedTemplate.enabled,
              trigger: this.selectedTemplate.trigger,
            });
          }
          if (Array.isArray(res.data?.deliveryLogs) && res.data.deliveryLogs.length > 0) {
            this.deliveryLogs = res.data.deliveryLogs;
          }
        })
        .catch(() => undefined);
    }
  }

  protected get selectedTemplate(): MessageTemplate {
    return this.templates.find((t) => t.id === this.selectedId) ?? this.templates[0];
  }

  protected selectNav(id: string): void {
    this.activeNavId = id;
  }

  protected selectTemplate(tpl: MessageTemplate): void {
    this.selectedId = tpl.id;
    this.saveFeedback = '';
    this.previewForm.reset({ enabled: tpl.enabled, trigger: tpl.trigger });
  }

  protected toggleLogs(): void {
    this.showLogs = !this.showLogs;
  }

  protected saveChanges(): void {
    if (this.previewForm.invalid) {
      this.previewForm.markAllAsTouched();
      return;
    }

    const { enabled, trigger } = this.previewForm.getRawValue();
    this.templates = this.templates.map((t) =>
      t.id === this.selectedId ? { ...t, enabled, trigger: trigger.trim() } : t,
    );
    this.saveFeedback = `${this.selectedTemplate.title} settings saved.`;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .patch(`/notifications/templates/${this.selectedId}`, { enabled, trigger: trigger.trim() })
        .catch(() => undefined);
    }
  }

  protected openModal(): void {
    this.createForm.reset({
      title: '',
      trigger: 'When service completes',
      preview: 'Thank you for visiting Main branch today.',
    });
    this.isModalOpen = true;
  }

  protected closeModal(): void {
    this.isModalOpen = false;
  }

  protected isTitleInvalid(): boolean {
    return isControlInvalid(this.createForm.get('title'));
  }

  protected titleError(): string {
    if (!this.isTitleInvalid()) {
      return '';
    }
    return getControlError(this.createForm.get('title'), 'businessName').replace('Business name', 'Template name');
  }

  protected createTemplate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const { title, trigger, preview } = this.createForm.getRawValue();
    const tempId = `tpl-${Date.now()}`;
    const created: MessageTemplate = {
      id: tempId,
      title: title.trim(),
      language: 'English',
      status: 'Pending',
      preview: preview.trim(),
      timestamp: 'Just now',
      trigger: trigger.trim(),
      enabled: true,
    };

    this.templates = [...this.templates, created];
    this.selectTemplate(created);
    this.isModalOpen = false;

    if (this.api && getStoredAuthToken()) {
      void this.api
        .post<MessageTemplate>('/notifications/templates', {
          title: created.title,
          trigger: created.trigger,
          preview: created.preview,
        })
        .then((res) => {
          if (res.data) {
            this.templates = this.templates.map((t) => (t.id === tempId ? res.data : t));
            this.selectedId = res.data.id;
          }
        })
        .catch(() => undefined);
    }
  }
}
