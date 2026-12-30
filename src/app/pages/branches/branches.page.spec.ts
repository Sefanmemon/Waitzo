import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

import { BranchesPage } from './branches.page';

describe('BranchesPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BranchesPage],
      providers: [provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('should render Waitzo branches, hours, and holiday exceptions', () => {
    const fixture = TestBed.createComponent(BranchesPage);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Branches');
    expect(compiled.textContent).toContain('Main branch');
    expect(compiled.textContent).toContain('West branch');
    expect(compiled.textContent).toContain('East branch');
    expect(compiled.textContent).toContain('Main branch hours');
    expect(compiled.textContent).toContain('Holiday exceptions');
    expect(compiled.textContent).toContain('Waitzo');
  });
});
