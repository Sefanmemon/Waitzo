import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { QueueControlPage } from './queue-control.page';

describe('QueueControlPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QueueControlPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Queue control centre cards and table', () => {
    const fixture = TestBed.createComponent(QueueControlPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Queue control centre');
    expect(compiled.textContent).toContain('General consultation');
    expect(compiled.textContent).toContain('B-017');
    expect(compiled.textContent).toContain('Service queues');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should toggle intake status between Open and Paused', () => {
    const fixture = TestBed.createComponent(QueueControlPage);
    fixture.detectChanges();

    const toggleBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Toggle intake for Checkup"]',
    ) as HTMLButtonElement;
    expect(toggleBtn.textContent?.trim()).toBe('Paused');

    toggleBtn.click();
    fixture.detectChanges();
    expect(toggleBtn.textContent?.trim()).toBe('Open');
  });
});
