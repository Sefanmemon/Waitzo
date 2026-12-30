import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { IonButton, IonInput } from '@ionic/angular';

import { CustomerShellComponent } from '../../shared/components/customer-shell/customer-shell.component';

import { CustomerFlowService } from './customer-flow.service';
import { CustomerI18nService } from './customer-i18n.service';

@Component({
  selector: 'app-customer-feedback',
  standalone: true,
  imports: [CustomerShellComponent, IonButton, IonInput, ReactiveFormsModule],
  template: `
    <app-customer-shell activeTab="feedback">
      <header class="ws-page-header">
        <h1 class="ws-page-header__title">{{ i18n.t('feedbackTitle') }}</h1>
        <p class="ws-page-header__subtitle">{{ i18n.t('feedbackSubtitle') }}</p>
      </header>

      <section class="ws-card" aria-label="Visit feedback form">
        <form class="ws-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="waitzo-field">
            <span class="waitzo-field__label">Rate your experience</span>
            <div class="cs-rating-row" role="group" aria-label="Rating out of 5">
              @for (star of ratings; track star) {
                <button
                  type="button"
                  class="lq-secondary-btn cs-slot-btn"
                  [class.cs-slot-btn--active]="selectedRating === star"
                  (click)="selectedRating = star"
                >
                  {{ star }} / 5
                </button>
              }
            </div>
          </div>

          <div class="waitzo-field">
            <label class="waitzo-field__label" for="cf-comment">Comments (optional)</label>
            <div class="waitzo-input-box">
              <ion-input
                id="cf-comment"
                class="waitzo-input"
                type="text"
                formControlName="comment"
                placeholder="Quick service and friendly staff"
                aria-label="Comments"
              />
            </div>
          </div>

          @if (flow.lastFeedback()) {
            <div class="ws-save-banner" role="status">
              Thank you for rating us {{ flow.lastFeedback()?.rating }} / 5.
            </div>
          }

          <ion-button type="submit" class="ws-save-btn">Submit feedback</ion-button>
        </form>
      </section>
    </app-customer-shell>
  `,
})
export class CustomerFeedbackPage {
  private readonly fb = inject(FormBuilder);
  protected readonly flow = inject(CustomerFlowService);
  protected readonly i18n = inject(CustomerI18nService);

  protected readonly ratings = [1, 2, 3, 4, 5];
  protected selectedRating = 5;

  protected readonly form = this.fb.nonNullable.group({
    comment: [''],
  });

  protected submit(): void {
    this.flow.submitFeedback(this.selectedRating, this.form.controls.comment.value);
  }
}
