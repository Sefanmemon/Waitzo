import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { WorkspaceSetupPage } from './workspace-setup.page';

describe('WorkspaceSetupPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceSetupPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render the Waitzo workspace setup screen', () => {
    const fixture = TestBed.createComponent(WorkspaceSetupPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Waitzo');
    expect(compiled.textContent).toContain('Set up your workspace');
    expect(compiled.textContent).toContain('Setup progress');
    expect(compiled.textContent).toContain('Branch information');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should toggle working days and save branch details', () => {
    const fixture = TestBed.createComponent(WorkspaceSetupPage);
    fixture.detectChanges();

    const sundayBtn = fixture.nativeElement.querySelector('button[aria-label="Sunday"]') as HTMLButtonElement;
    expect(sundayBtn.getAttribute('aria-pressed')).toBe('false');

    sundayBtn.click();
    fixture.detectChanges();
    expect(sundayBtn.getAttribute('aria-pressed')).toBe('true');

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Main branch saved');
  });
});
