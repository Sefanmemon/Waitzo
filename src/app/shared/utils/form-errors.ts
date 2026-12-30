import type { AbstractControl } from '@angular/forms';

const FIELD_LABELS: Record<string, string> = {
  businessName: 'Business name',
  email: 'Work email',
  password: 'Password',
  branchName: 'Branch name',
  timezone: 'Timezone',
  address: 'Address',
  opensAt: 'Opening time',
  closesAt: 'Closing time',
};

/**
 * Returns true when an invalid control has been interacted with by the user.
 */
export function isControlInvalid(control: AbstractControl | null): boolean {
  return Boolean(control && control.invalid && (control.dirty || control.touched));
}

/**
 * Maps reactive form validation errors to concise user-facing messages.
 */
export function getControlError(control: AbstractControl | null, fieldKey: string): string {
  if (!isControlInvalid(control) || !control?.errors) {
    return '';
  }

  const label = FIELD_LABELS[fieldKey] ?? 'This field';

  if (control.errors['required']) {
    return `${label} is required.`;
  }

  if (control.errors['email']) {
    return 'Enter a valid work email address.';
  }

  if (control.errors['minlength']) {
    const requiredLength = control.errors['minlength'].requiredLength as number;
    return `${label} must be at least ${requiredLength} characters.`;
  }

  return `${label} is invalid.`;
}
