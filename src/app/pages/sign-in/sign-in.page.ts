import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline, eyeOffOutline, eyeOutline } from 'ionicons/icons';

import { AuthService } from '../../core/auth/auth.service';
import { AuthShellComponent } from '../../shared/components/auth-shell/auth-shell.component';
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [
    AuthShellComponent,
    IonButton,
    IonButtons,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonModal,
    IonSpinner,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './sign-in.page.html',
  styleUrls: ['./sign-in.page.scss'],
})
export class SignInPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected showPassword = false;
  protected readonly isLoading = signal(false);
  protected readonly authError = signal('');
  protected isForgotOpen = false;
  protected resetSubmitted = false;

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberDevice: [false],
  });

  protected readonly resetForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    addIcons({ closeOutline, eyeOffOutline, eyeOutline });
  }

  protected togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  protected isInvalid(field: 'email' | 'password'): boolean {
    return isControlInvalid(this.form.get(field));
  }

  protected errorFor(field: 'email' | 'password'): string {
    return getControlError(this.form.get(field), field);
  }

  protected isResetInvalid(): boolean {
    return isControlInvalid(this.resetForm.get('email'));
  }

  protected resetError(): string {
    return getControlError(this.resetForm.get('email'), 'email');
  }

  protected async onSubmit(): Promise<void> {
    if (this.isLoading()) {
      return;
    }

    if (this.form.invalid) {
      this.authError.set('');
      this.form.markAllAsTouched();
      return;
    }

    this.authError.set('');
    this.isLoading.set(true);
    const { email, password, rememberDevice } = this.form.getRawValue();

    try {
      const user = await this.authService.login({ email, password, rememberDevice });
      await this.router.navigate([this.authService.defaultRouteForRole(user.role)], {
        replaceUrl: true,
      });
    } catch (error) {
      this.authError.set(
        error instanceof Error ? error.message : 'Unable to sign in. Please verify your email and password.',
      );
    } finally {
      this.isLoading.set(false);
    }
  }

  protected openForgotPassword(): void {
    const currentEmail = this.form.controls.email.value;
    this.resetSubmitted = false;
    this.resetForm.reset({ email: currentEmail });
    this.isForgotOpen = true;
  }

  protected closeForgotPassword(): void {
    this.isForgotOpen = false;
  }

  protected async submitReset(): Promise<void> {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }
    try {
      await this.authService.requestPasswordReset(this.resetForm.controls.email.value);
    } catch {
      // Keep reset confirmation consistent to avoid revealing account state.
    }
    this.resetSubmitted = true;
  }
}
