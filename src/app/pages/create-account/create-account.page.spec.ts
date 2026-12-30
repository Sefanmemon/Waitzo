import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { vi } from 'vitest';

import { CreateAccountPage } from './create-account.page';

describe('CreateAccountPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateAccountPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should create the create-account page', () => {
    const fixture = TestBed.createComponent(CreateAccountPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Create your workspace');
    expect(compiled.textContent).toContain('Already registered?');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should validate required fields before navigating', () => {
    const fixture = TestBed.createComponent(CreateAccountPage);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(navSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Business name is required.');
    expect(fixture.nativeElement.textContent).toContain('Work email is required.');
    expect(fixture.nativeElement.textContent).toContain('Password is required.');
  });

  it('should navigate to workspace setup when create-account form is valid', async () => {
    const fixture = TestBed.createComponent(CreateAccountPage);
    const component = fixture.componentInstance as unknown as {
      form: {
        setValue: (val: { businessName: string; email: string; password: string }) => void;
      };
    };
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      businessName: 'Harbor Dental Studio',
      email: 'team@harbordental.example',
      password: 'password123',
    });

    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await Promise.resolve();
    await fixture.whenStable();

    expect(navSpy).toHaveBeenCalledWith(['/workspace-setup'], {
      state: {
        source: 'create-account',
        businessName: 'Harbor Dental Studio',
        email: 'team@harbordental.example',
      },
    });
  });
});
