import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { Toast, ToastData, ToastTone } from '../shared/ui/toast';

export type { ToastTone };

export interface ToastOptions {
  message?: string;
  /** e.g. { label: 'Undo', run: () => … } */
  action?: { label: string; run: () => void };
  /** ms before it closes. 0 keeps it open. Default 5000. */
  duration?: number;
}

/**
 * Toasts on top of MatSnackBar (one at a time, per Material guidance).
 *   inject(ToastService).success('Order shipped', { message: '#1042 is on its way' });
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly snack = inject(MatSnackBar);

  show(tone: ToastTone, title: string, opts: ToastOptions = {}): MatSnackBarRef<Toast> {
    const ref = this.snack.openFromComponent<Toast, ToastData>(Toast, {
      data: { tone, title, message: opts.message, action: opts.action?.label },
      duration: opts.duration ?? 5000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: ['app-toast', `app-toast-${tone}`],
      politeness: tone === 'danger' ? 'assertive' : 'polite',
    });
    if (opts.action) ref.onAction().subscribe(() => opts.action!.run());
    return ref;
  }

  info(title: string, opts?: ToastOptions) { return this.show('info', title, opts); }
  success(title: string, opts?: ToastOptions) { return this.show('success', title, opts); }
  warning(title: string, opts?: ToastOptions) { return this.show('warning', title, opts); }
  danger(title: string, opts?: ToastOptions) { return this.show('danger', title, opts); }
}
