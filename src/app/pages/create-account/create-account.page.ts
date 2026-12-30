import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonIcon, IonInput } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';

import { AuthService } from '../../core/auth/auth.service';
import { AuthShellComponent } from '../../shared/components/auth-shell/auth-shell.component';
import { getControlError, isControlInvalid } from '../../shared/utils/form-errors';

@Component({
  selector: 'app-create-account',
  standalone: true,
  imports: [AuthShellComponent, IonButton, IonIcon, IonInput, ReactiveFormsModule, RouterLink],
  templateUrl: './create-account.page.html',
  styleUrls: ['./create-account.page.scss'],
})
export class CreateAccountPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  protected showPassword = false;

  protected readonly form = this.fb.nonNullable.group({
    businessName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    addIcons({ eyeOffOutline, eyeOutline });
  }

  protected togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  protected isInvalid(field: 'businessName' | 'email' | 'password'): boolean {
    return isControlInvalid(this.form.get(field));
  }

  protected errorFor(field: 'businessName' | 'email' | 'password'): string {
    return getControlError(this.form.get(field), field);
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { businessName, email, password } = this.form.getRawValue();
    try {
      await this.authService.registerWorkspace(businessName, email, password);
    } catch {
      // Fallback to local workspace session if backend is unreachable.
      this.authService.createWorkspaceSession(businessName, email);
    }
    void this.router.navigate(['/workspace-setup'], {
      state: {
        source: 'create-account',
        businessName,
        email,
      },
    });
  }
}
