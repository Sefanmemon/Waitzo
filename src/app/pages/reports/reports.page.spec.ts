import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { ReportsPage } from './reports.page';

describe('ReportsPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportsPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo reports KPIs, weekday chart, and completion donut', () => {
    const fixture = TestBed.createComponent(ReportsPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Reports & analytics');
    expect(compiled.textContent).toContain('1,820');
    expect(compiled.textContent).toContain('Visits by weekday');
    expect(compiled.textContent).toContain('Service completion');
    expect(compiled.textContent).toContain('182');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should show CSV export feedback and update active weekday', () => {
    const fixture = TestBed.createComponent(ReportsPage);
    fixture.detectChanges();

    const wedBtn = fixture.nativeElement.querySelector('button[aria-label^="Wed:"]') as HTMLButtonElement;
    wedBtn.click();
    fixture.detectChanges();
    expect(wedBtn.getAttribute('aria-pressed')).toBe('true');

    const exportBtn = fixture.nativeElement.querySelector('ion-button.lq-new-btn') as HTMLElement;
    exportBtn.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('CSV report exported');
  });
});
