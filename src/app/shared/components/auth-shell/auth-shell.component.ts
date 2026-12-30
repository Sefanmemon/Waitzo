import { Component, Input } from '@angular/core';
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonModal, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

import { WaitzoLogoComponent } from '../waitzo-logo/waitzo-logo.component';

type SupportTopic = 'privacy' | 'terms' | 'help';

interface SupportContent {
  title: string;
  body: string;
}

const SUPPORT_TOPICS: Record<SupportTopic, SupportContent> = {
  privacy: {
    title: 'Privacy Policy',
    body: 'Waitzo processes account and workspace details solely to support queue and appointment workflows.',
  },
  terms: {
    title: 'Terms of Service',
    body: 'Waitzo is provided for managing guest queues, check-ins, and service updates.',
  },
  help: {
    title: 'Workspace Help',
    body: 'Enter your registered email and password to access your Customer or Business Admin section.',
  },
};

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonModal, IonTitle, IonToolbar, WaitzoLogoComponent],
  templateUrl: './auth-shell.component.html',
  styleUrls: ['./auth-shell.component.scss'],
})
export class AuthShellComponent {
  @Input({ required: true }) heading!: string;
  @Input({ required: true }) subheading!: string;

  protected activeTopic: SupportContent | null = null;

  constructor() {
    addIcons({ closeOutline });
  }

  protected openSupport(topic: SupportTopic): void {
    this.activeTopic = SUPPORT_TOPICS[topic];
  }

  protected closeSupport(): void {
    this.activeTopic = null;
  }
}
