import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { CustomersPage } from './customers.page';

describe('CustomersPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomersPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo customer records and default summary', () => {
    const fixture = TestBed.createComponent(CustomersPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Customers');
    expect(compiled.textContent).toContain('Aarav P.');
    expect(compiled.textContent).toContain('Customer summary');
    expect(compiled.textContent).toContain('A-024');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should update customer summary when selecting another row', () => {
    const fixture = TestBed.createComponent(CustomersPage);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('.cu-row-btn') as NodeListOf<HTMLButtonElement>;
    rows[1].click();
    fixture.detectChanges();

    const summary = fixture.nativeElement.querySelector('.ap-details-card') as HTMLElement;
    expect(summary.textContent).toContain('Neha S.');
    expect(summary.textContent).toContain('B-018');
  });
});
