import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { SubscriptionPage } from './subscription.page';

describe('SubscriptionPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo subscription plan, usage bars, and payment history', () => {
    const fixture = TestBed.createComponent(SubscriptionPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Subscription');
    expect(compiled.textContent).toContain('Professional plan');
    expect(compiled.textContent).toContain('1,820 / 3,000');
    expect(compiled.textContent).toContain('Payment history');
    expect(compiled.textContent).toContain('WZ-INV-1201');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should announce invoice download when Download is clicked', () => {
    const fixture = TestBed.createComponent(SubscriptionPage);
    fixture.detectChanges();

    const downloadBtn = fixture.nativeElement.querySelector('.sb-action-link') as HTMLButtonElement;
    downloadBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Invoice WZ-INV-1201 downloaded.');
  });
});
