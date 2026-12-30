import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { StaffRolesPage } from './staff-roles.page';

describe('StaffRolesPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffRolesPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo team members and invite section', () => {
    const fixture = TestBed.createComponent(StaffRolesPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Staff & roles');
    expect(compiled.textContent).toContain('Alex Rao');
    expect(compiled.textContent).toContain('Maya Shah');
    expect(compiled.textContent).toContain('Invite a team member');
    expect(compiled.textContent).toContain('Waitzo');
  });

  it('should validate email and add invited team member on valid submit', () => {
    const fixture = TestBed.createComponent(StaffRolesPage);
    const component = fixture.componentInstance as unknown as {
      inviteForm: { setValue: (val: { email: string; role: string; branch: string }) => void };
    };

    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Work email is required.');

    component.inviteForm.setValue({
      email: 'kiran.mehta@waitzo.example',
      role: 'Receptionist',
      branch: 'Main branch',
    });
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Kiran Mehta');
    expect(fixture.nativeElement.textContent).toContain('Invitation prepared');
  });
});
