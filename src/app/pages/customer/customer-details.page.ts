import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonCheckbox, IonInput } from '@ionic/angular';

import { AuthService } from '../../core/auth/auth.service';
import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';
import { QueueStoreService } from '../../shared/services/queue-store.service';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-details',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, IonCheckbox, IonInput, ReactiveFormsModule, RouterLink],
  template: `
    <app-customer-shell activeTab="services">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('detailsTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ flow.selectedService() }} &bull; {{ i18n.t('detailsSubtitle') }}</p>
      </header>

      <div class="nt-grid">
        <section class="ws-card nt-form-card" aria-label="Customer queue details">
          <form class="ws-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="ws-form-row">
              <div class="waitzo-field">
                <label class="waitzo-field__label" for="cd-name">Full name</label>
                <div class="waitzo-input-box">
                  <ion-input
                    id="cd-name"
                    class="waitzo-input"
                    type="text"
                    formControlName="name"
                    placeholder="Enter your name"
                    aria-label="Full name"
                  />
                </div>
              </div>

              <div class="waitzo-field">
                <label class="waitzo-field__label" for="cd-mobile">Mobile number</label>
                <div class="waitzo-input-box">
                  <ion-input
                    id="cd-mobile"
                    class="waitzo-input"
                    type="tel"
                    inputmode="tel"
                    formControlName="mobile"
                    placeholder="+91 98XXX XXXXX"
                    aria-label="Mobile number"
                  />
                </div>
              </div>
            </div>

            <ion-checkbox class="nt-checkbox" labelPlacement="end" formControlName="whatsapp">
              Send WhatsApp live turn updates
            </ion-checkbox>

            <div class="nt-actions">
              <ion-button type="submit" class="ws-save-btn">{{ i18n.t('generateToken') }}</ion-button>
              <a class="lq-secondary-btn cs-back-btn" routerLink="/customer/services">Back</a>
            </div>
          </form>
        </section>

        <aside class="ws-card" aria-label="Queue preview">
          <header class="nt-card-head">
            <h2 class="ws-card__title">Queue preview</h2>
            <p class="ws-card__subtitle">{{ flow.selectedService() }}</p>
          </header>

          <div class="nt-preview-stats">
            <div class="nt-stat-box">
              <strong class="nt-stat-box__val">{{ preview.waiting }}</strong>
              <span class="nt-stat-box__label">Waiting</span>
            </div>
            <div class="nt-stat-box">
              <strong class="nt-stat-box__val">{{ preview.wait }}</strong>
              <span class="nt-stat-box__label">Estimated wait</span>
            </div>
          </div>

          <div class="nt-next-number">Next number: {{ preview.nextNumber }}</div>
        </aside>
      </div>
    </app-customer-shell>
  `,
})
export class CustomerDetailsPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly store = inject(QueueStoreService);
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);

  protected readonly form = this.fb.nonNullable.group({
    name: [this.auth.user()?.name ?? 'Sefan Memon', [Validators.required]],
    mobile: ['+91 98XXX XXXXX'],
    whatsapp: [true],
  });

  protected get preview(): { waiting: number; wait: string; nextNumber: string } {
    return this.store.getPreviewForService(this.flow.selectedService());
  }

  protected submit(): void {
    const { name, mobile, whatsapp } = this.form.getRawValue();
    this.flow.issueCustomerToken(name, mobile, whatsapp);
    void this.router.navigate(['/customer/token']);
  }
}
