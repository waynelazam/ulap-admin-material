import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';
export interface ToastData { tone: ToastTone; title: string; message?: string; action?: string }

const ICON: Record<ToastTone, string> = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' };

/** Snackbar body: icon, title, optional message and action. Opened by ToastService. */
@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <mat-icon [svgIcon]="icon" class="icon" [class]="'tone-' + data.tone" />
    <div class="text">
      <p class="title">{{ data.title }}</p>
      @if (data.message) { <p class="message">{{ data.message }}</p> }
    </div>
    @if (data.action) {
      <button matButton class="action" (click)="ref.dismissWithAction()">{{ data.action }}</button>
    }
    <button matIconButton class="close" aria-label="Dismiss" (click)="ref.dismiss()">
      <mat-icon svgIcon="x" />
    </button>
  `,
  styles: `
    :host { display: flex; align-items: flex-start; gap: 12px; color: var(--mat-sys-inverse-on-surface); }
    .icon { flex: none; width: 22px; height: 22px; margin-top: 1px; }
    .tone-info { color: var(--mat-sys-inverse-primary); }
    .tone-success { color: light-dark(#7fd3ab, #17734f); }
    .tone-warning { color: var(--app-sun); }
    .tone-danger { color: light-dark(#ffb4ab, #ba1a1a); }
    .text { flex: 1; min-width: 0; }
    .title { font: var(--mat-sys-title-small); }
    .message { font: var(--mat-sys-body-medium); opacity: 0.8; margin-top: 2px; }
    .action { align-self: center; color: var(--mat-sys-inverse-primary) !important; }
    .close { margin: -8px -8px -8px 0; color: inherit; opacity: 0.7; }
  `,
})
export class Toast {
  protected readonly data = inject<ToastData>(MAT_SNACK_BAR_DATA);
  protected readonly ref = inject(MatSnackBarRef<Toast>);
  protected readonly icon = ICON[this.data.tone];
}
