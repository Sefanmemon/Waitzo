import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-waitzo-logo',
  standalone: true,
  template: `
    <div class="waitzo-brand" [class.waitzo-brand--dark-text]="tone === 'dark'">
      <span class="waitzo-brand__badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="5" width="16" height="3.2" rx="1.6" fill="currentColor" />
          <rect x="4" y="10.4" width="11.5" height="3.2" rx="1.6" fill="currentColor" opacity="0.9" />
          <rect x="4" y="15.8" width="7.5" height="3.2" rx="1.6" fill="currentColor" opacity="0.78" />
          <circle cx="17.8" cy="15.8" r="2.6" fill="currentColor" />
        </svg>
      </span>
      <span class="waitzo-brand__name">Waitzo</span>
    </div>
  `,
  styles: [
    `
      .waitzo-brand {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        color: #ffffff;
        user-select: none;
      }

      .waitzo-brand--dark-text {
        color: var(--waitzo-text);
      }

      .waitzo-brand__badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background-color: var(--waitzo-blue);
        color: #ffffff;
        flex-shrink: 0;
      }

      .waitzo-brand__badge svg {
        width: 20px;
        height: 20px;
      }

      .waitzo-brand__name {
        font-size: 1.1875rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        line-height: 1;
      }
    `,
  ],
})
export class WaitzoLogoComponent {
  @Input() tone: 'light' | 'dark' = 'light';
}
