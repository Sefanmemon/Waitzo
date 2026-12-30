import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { vi } from 'vitest';

import { NewTokenPage } from './new-token.page';

describe('NewTokenPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewTokenPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render the Waitzo new walk-in token screen', () => {
    const fixture = TestBed.createComponent(NewTokenPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('New walk-in token');
    expect(compiled.textContent).toContain('Customer details');
    expect(compiled.textContent).toContain('Queue preview');
    expect(compiled.textContent).toContain('Next number: A-028');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should generate a token and allow cancelling back to live queue', () => {
    const fixture = TestBed.createComponent(NewTokenPage);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Created (A-028)');

    const cancelBtn = fixture.nativeElement.querySelector('.nt-cancel-btn') as HTMLButtonElement;
    cancelBtn.click();
    expect(navSpy).toHaveBeenCalledWith(['/live-queue']);
  });
});
