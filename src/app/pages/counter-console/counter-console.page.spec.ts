import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { CounterConsolePage } from './counter-console.page';

describe('CounterConsolePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CounterConsolePage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Counter 01 console, session summary, and up next list', () => {
    const fixture = TestBed.createComponent(CounterConsolePage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Counter 01');
    expect(compiled.textContent).toContain('A-023');
    expect(compiled.textContent).toContain('48 completed');
    expect(compiled.textContent).toContain('12 waiting');
    expect(compiled.textContent).toContain('A-024');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should advance next token when completing service', () => {
    const fixture = TestBed.createComponent(CounterConsolePage);
    fixture.detectChanges();

    const completeBtn = fixture.nativeElement.querySelector('.cc-complete-btn') as HTMLButtonElement;
    completeBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('A-023 completed. Now serving A-024.');
    expect(fixture.nativeElement.textContent).toContain('49 completed');
    expect(fixture.nativeElement.textContent).toContain('11 waiting');
  });
});
