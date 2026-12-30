import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { AppointmentsPage } from './appointments.page';

describe('AppointmentsPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentsPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo appointments calendar and default details', () => {
    const fixture = TestBed.createComponent(AppointmentsPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Appointments');
    expect(compiled.textContent).toContain('Aarav P.');
    expect(compiled.textContent).toContain('10:00 AM');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should check in the selected appointment', () => {
    const fixture = TestBed.createComponent(AppointmentsPage);
    fixture.detectChanges();

    const checkInBtn = fixture.nativeElement.querySelector('.ap-details-actions ion-button') as HTMLButtonElement;
    checkInBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Aarav P. checked in for 10:00 AM.');
  });
});
