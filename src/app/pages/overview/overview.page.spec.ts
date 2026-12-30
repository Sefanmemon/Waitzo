import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { OverviewPage } from './overview.page';

describe('OverviewPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OverviewPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo business overview KPIs, charts, and counters', () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Business overview');
    expect(compiled.textContent).toContain('128');
    expect(compiled.textContent).toContain('Hourly customer traffic');
    expect(compiled.textContent).toContain('Queue breakdown');
    expect(compiled.textContent).toContain('Counter 01');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should update selected hour summary when clicking a bar', () => {
    const fixture = TestBed.createComponent(OverviewPage);
    fixture.detectChanges();

    const bars = fixture.nativeElement.querySelectorAll('.ov-bar-col') as NodeListOf<HTMLButtonElement>;
    bars[2].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('11: 47 tokens');
  });
});
