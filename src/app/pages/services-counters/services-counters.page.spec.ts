import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { ServicesCountersPage } from './services-counters.page';

describe('ServicesCountersPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServicesCountersPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo services and counters tables', () => {
    const fixture = TestBed.createComponent(ServicesCountersPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Services & counters');
    expect(compiled.textContent).toContain('General consultation');
    expect(compiled.textContent).toContain('Counter 01');
    expect(compiled.textContent).toContain('Dr. A. Rao');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should toggle service and counter statuses', () => {
    const fixture = TestBed.createComponent(ServicesCountersPage);
    fixture.detectChanges();

    const srvBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Toggle status for Health checkup"]',
    ) as HTMLButtonElement;
    expect(srvBtn.textContent?.trim()).toBe('Paused');
    srvBtn.click();
    fixture.detectChanges();
    expect(srvBtn.textContent?.trim()).toBe('Active');
  });
});
