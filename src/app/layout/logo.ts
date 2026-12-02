import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/** Brand mark: a four-point star. Replace with your logo. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--mat-sys-primary)" />
      <path d="M16 6c.9 5.4 4.6 9.1 10 10-5.4.9-9.1 4.6-10 10-.9-5.4-4.6-9.1-10-10 5.4-.9 9.1-4.6 10-10z" fill="var(--app-sun)" />
    </svg>
    @if (withText()) { <span>Ulap</span> }
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 10px; }
    span { font: 700 20px/1 var(--mat-sys-headline-small-font); letter-spacing: -0.02em; color: var(--mat-sys-on-surface); }
  `,
})
export class Logo {
  readonly size = input(32);
  readonly withText = input(true, { transform: booleanAttribute });
}
