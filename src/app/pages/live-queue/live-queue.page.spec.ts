import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { LiveQueuePage } from './live-queue.page';

describe('LiveQueuePage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LiveQueuePage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo live queue overview and active counter', () => {
    const fixture = TestBed.createComponent(LiveQueuePage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Waitzo');
    expect(compiled.textContent).toContain('Live queue');
    expect(compiled.textContent).toContain('A-023');
    expect(compiled.textContent).toContain('Aarav P.');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should advance next token when completing current service', () => {
    const fixture = TestBed.createComponent(LiveQueuePage);
    fixture.detectChanges();

    const completeBtn = fixture.nativeElement.querySelector('.lq-complete-btn') as HTMLButtonElement;
    completeBtn.click();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('A-023 completed. Now serving A-024.');
    expect(compiled.textContent).toContain('49');
  });
});
