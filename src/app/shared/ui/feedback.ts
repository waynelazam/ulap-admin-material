import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/* ------------------------------------------------------------------ *
 * Inline alert — a notification that sits in the page flow.
 *   <app-alert tone="warning" title="Payment method expiring" dismissible>
 *     Update your card before Dec 31.
 *     <button alert-actions matButton="outlined">Update card</button>
 *   </app-alert>
 * ------------------------------------------------------------------ */
export type AlertTone = 'info' | 'success' | 'warning' | 'danger';
const ALERT_ICON: Record<AlertTone, string> = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' };

@Component({
  selector: 'app-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  host: { '[class]': "'tone-' + tone()", '[hidden]': 'closed()', '[attr.role]': "tone() === 'danger' ? 'alert' : 'status'" },
  template: `
    <mat-icon [svgIcon]="icon()" class="icon" />
    <div class="body">
      <p class="title">{{ title() }}</p>
      <div class="text"><ng-content /></div>
      <div class="actions"><ng-content select="[alert-actions]" /></div>
    </div>
    @if (dismissible()) {
      <button matIconButton class="close" aria-label="Dismiss" (click)="close()"><mat-icon svgIcon="x" /></button>
    }
  `,
  styles: `
    :host { display: flex; gap: 12px; padding: 16px; border-radius: var(--app-radius-control); border: 1px solid transparent; }
    :host([hidden]) { display: none; }
    :host.tone-info { background: var(--mat-sys-primary-container); color: var(--mat-sys-on-primary-container); }
    :host.tone-success { background: var(--app-success-container); color: var(--app-on-success-container); }
    :host.tone-warning { background: var(--app-warning-container); color: var(--app-on-warning-container); }
    :host.tone-danger { background: var(--mat-sys-error-container); color: var(--mat-sys-on-error-container); }
    .icon { flex: none; width: 22px; height: 22px; }
    .body { flex: 1; min-width: 0; }
    .title { font: var(--mat-sys-title-small); }
    .text { font: var(--mat-sys-body-medium); opacity: 0.9; margin-top: 2px; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .actions:empty { display: none; }
    .close { margin: -10px -10px -10px 0; color: inherit; }
  `,
})
export class Alert {
  readonly tone = input<AlertTone>('info');
  readonly title = input.required<string>();
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = output<void>();
  protected readonly closed = signal(false);
  protected readonly icon = computed(() => ALERT_ICON[this.tone()]);
  close() { this.closed.set(true); this.dismissed.emit(); }
}

/* ------------------------------------------------------------------ *
 * Status pill — <app-status tone="success">Paid</app-status>
 * ------------------------------------------------------------------ */
export type StatusTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': "'tone-' + tone()" },
  template: `<span class="dot"></span><ng-content />`,
  styles: `
    :host { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border-radius: 999px;
      font: var(--mat-sys-label-medium); font-weight: 600; white-space: nowrap; }
    .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    :host.tone-neutral { background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface-variant); }
    :host.tone-primary { background: var(--mat-sys-primary-container); color: var(--mat-sys-on-primary-container); }
    :host.tone-success { background: var(--app-success-container); color: var(--app-on-success-container); }
    :host.tone-warning { background: var(--app-warning-container); color: var(--app-on-warning-container); }
    :host.tone-danger { background: var(--mat-sys-error-container); color: var(--mat-sys-on-error-container); }
  `,
})
export class Status {
  readonly tone = input<StatusTone>('neutral');
}

/* ------------------------------------------------------------------ *
 * Avatar — initials (or photo) on a soft tint that follows light/dark.
 * ------------------------------------------------------------------ */
const HUES = [250, 75, 160, 330, 285, 205];

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'size()', '[style.--hue]': 'hue()' },
  template: `@if (src()) { <img [src]="src()" [alt]="name()" /> } @else { {{ initials() }} }`,
  styles: `
    :host { display: inline-grid; place-items: center; flex: none; border-radius: 50%; overflow: hidden;
      font-weight: 650; color: var(--mat-sys-on-surface);
      background: light-dark(oklch(0.93 0.04 var(--hue)), oklch(0.36 0.04 var(--hue))); }
    :host.sm { width: 32px; height: 32px; font-size: 12px; }
    :host.md { width: 40px; height: 40px; font-size: 14px; }
    :host.lg { width: 56px; height: 56px; font-size: 17px; }
    img { width: 100%; height: 100%; object-fit: cover; }
  `,
})
export class Avatar {
  readonly name = input.required<string>();
  readonly src = input<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  protected readonly initials = computed(() => this.name().split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase());
  protected readonly hue = computed(() => HUES[[...this.name()].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length]);
}

/* ------------------------------------------------------------------ *
 * Empty state — say what's missing, offer the next step.
 *   <app-empty-state icon="box" title="No products yet" message="…"><button matButton="filled">Add product</button></app-empty-state>
 * tone: 'primary' (nothing yet) | 'neutral' (nothing matched) | 'danger' (couldn't load)
 * ------------------------------------------------------------------ */
@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  host: { '[class]': "size() + ' tone-' + tone()" },
  template: `
    <div class="pic" aria-hidden="true">
      <div class="sheet"><i></i><i></i>@if (size() === 'page') { <i></i> }</div>
      <span class="badge"><mat-icon [svgIcon]="icon()" /></span>
    </div>
    <h2 class="title">{{ title() }}</h2>
    @if (message()) { <p class="message">{{ message() }}</p> }
    <div class="actions"><ng-content /></div>
  `,
  styles: `
    :host { display: block; max-width: 440px; margin: 0 auto; padding: 48px 24px; text-align: center; }
    :host.page { padding: 80px 24px; }
    .pic { position: relative; margin: 0 auto; width: 128px; height: 80px; }
    :host.page .pic { width: 176px; height: 112px; }
    .sheet { position: absolute; inset: 0 0 auto; height: 64px; display: grid; align-content: start; gap: 8px; padding: 12px;
      border: 1px dashed var(--mat-sys-outline-variant); border-radius: var(--app-radius-control); background: var(--mat-sys-surface-container-lowest); }
    :host.page .sheet { height: 96px; }
    .sheet i { display: block; height: 8px; border-radius: 4px; background: var(--mat-sys-surface-container-high); }
    .sheet i:nth-child(1) { width: 75%; } .sheet i:nth-child(2) { width: 50%; } .sheet i:nth-child(3) { width: 66%; }
    .badge { position: absolute; left: 50%; bottom: -4px; translate: -50% 0; display: grid; place-items: center;
      width: 44px; height: 44px; border-radius: 50%; box-shadow: 0 0 0 4px var(--mat-sys-surface-container-lowest); }
    :host.page .badge { width: 56px; height: 56px; }
    :host.tone-primary .badge { background: var(--mat-sys-primary-container); color: var(--mat-sys-on-primary-container); }
    :host.tone-neutral .badge { background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface-variant); }
    :host.tone-danger .badge { background: var(--mat-sys-error-container); color: var(--mat-sys-on-error-container); }
    .title { margin-top: 24px; font: var(--mat-sys-title-large); font-family: var(--mat-sys-headline-small-font); font-weight: 650; }
    :host.page .title { font: var(--mat-sys-headline-small); font-weight: 650; }
    .message { margin: 8px auto 0; max-width: 360px; font: var(--mat-sys-body-medium); color: var(--mat-sys-on-surface-variant); }
    .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 24px; }
    .actions:empty { display: none; }
  `,
})
export class EmptyState {
  readonly icon = input('box');
  readonly title = input.required<string>();
  readonly message = input<string>();
  readonly size = input<'page' | 'inline'>('inline');
  readonly tone = input<'primary' | 'neutral' | 'danger'>('primary');
}
