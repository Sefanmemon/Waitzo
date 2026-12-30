import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { vi } from 'vitest';

import { AUTH_PROVIDER } from '../../core/auth/auth.models';
import { DevAuthProvider } from '../../core/auth/dev-auth.provider';

import { SignInPage } from './sign-in.page';

describe('SignInPage', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SignInPage],
      providers: [provideIonicAngular(), provideRouter([]), { provide: AUTH_PROVIDER, useClass: DevAuthProvider }],
    }).compileComponents();
  });

  it('should render the sign-in page with Waitzo branding', () => {
    const fixture = TestBed.createComponent(SignInPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Waitzo');
    expect(compiled.textContent).toContain('Welcome back');
  });

  it('should not navigate when form is invalid and should display validation errors', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
    await (fixture.componentInstance as unknown as { onSubmit: () => Promise<void> }).onSubmit();
    fixture.detectChanges();

    expect(navSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Work email is required.');
    expect(fixture.nativeElement.textContent).toContain('Password is required.');
  });

  it('should display error message for incorrect credentials', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: { email: string; password: string; rememberDevice: boolean }) => void };
      onSubmit: () => Promise<void>;
    };
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      email: 'sefanimemon@gmail.com',
      password: 'WrongPassword',
      rememberDevice: false,
    });
    fixture.detectChanges();

    await component.onSubmit();
    fixture.detectChanges();

    expect(navSpy).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Invalid email or password');
  });

  it('should redirect customer credentials to /customer', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: { email: string; password: string; rememberDevice: boolean }) => void };
      onSubmit: () => Promise<void>;
    };
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      email: 'sefanimemon@gmail.com',
      password: 'Sefan@9799',
      rememberDevice: false,
    });
    fixture.detectChanges();

    await component.onSubmit();
    expect(navSpy).toHaveBeenCalledWith(['/customer'], { replaceUrl: true });
  });

  it('should redirect business admin credentials to /overview', async () => {
    const fixture = TestBed.createComponent(SignInPage);
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: { email: string; password: string; rememberDevice: boolean }) => void };
      onSubmit: () => Promise<void>;
    };
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.form.setValue({
      email: 'sefan.jilani.tech.solution@gmail.com',
      password: 'Sefan@9799',
      rememberDevice: true,
    });
    fixture.detectChanges();

    await component.onSubmit();
    expect(navSpy).toHaveBeenCalledWith(['/overview'], { replaceUrl: true });
  });
});
