import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { NotificationsPage } from './notifications.page';

describe('NotificationsPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationsPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo message templates and Token called preview', () => {
    const fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Notifications');
    expect(compiled.textContent).toContain('Message templates');
    expect(compiled.textContent).toContain('Token called');
    expect(compiled.textContent).toContain('Your token A-024 has been called.');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should switch preview when selecting another template', () => {
    const fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('.nf-template-row') as NodeListOf<HTMLButtonElement>;
    rows[0].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Your Waitzo token A-024 is confirmed');
    const component = fixture.componentInstance as unknown as {
      previewForm: { controls: { trigger: { value: string } } };
    };
    expect(component.previewForm.controls.trigger.value).toBe('When token is created');
  });
});
