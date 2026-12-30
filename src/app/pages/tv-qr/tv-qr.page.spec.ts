import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { TvQrPage } from './tv-qr.page';

describe('TvQrPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TvQrPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo TV & QR poster, pairing form, and paired devices', () => {
    const fixture = TestBed.createComponent(TvQrPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('TV & QR devices');
    expect(compiled.textContent).toContain('Public QR poster');
    expect(compiled.textContent).toContain('SCAN TO JOIN');
    expect(compiled.textContent).toContain('Reception TV');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should pair a new display when pairing code is submitted', () => {
    const fixture = TestBed.createComponent(TvQrPage);
    fixture.detectChanges();

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Lobby display (WZ - 8421)');
    expect(fixture.nativeElement.textContent).toContain('Display paired using code WZ - 8421.');
  });
});
