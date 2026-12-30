import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo workspace settings cards without CityCare branding', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Workspace settings');
    expect(compiled.textContent).toContain('Branding & language');
    expect(compiled.textContent).toContain('Privacy & queue policies');
    expect(compiled.textContent).toContain('Show Waitzo attribution');
    expect(compiled.textContent).toContain('Waitzo');
    expect(compiled.textContent).not.toContain('CityCare');
  });

  it('should toggle audit log and show save feedback on Save changes', () => {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();

    const auditBtn = fixture.nativeElement.querySelector('.st-audit-btn') as HTMLButtonElement;
    auditBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('updated no-show grace period');

    const saveBtn = fixture.nativeElement.querySelector('ion-button.lq-new-btn') as HTMLElement;
    saveBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Workspace settings saved for Waitzo Clinic');
  });
});
