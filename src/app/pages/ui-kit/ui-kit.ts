import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { ToastService, ToastTone } from '../../core/toast.service';
import {
  Alert, Avatar, ChartSkeleton, EmptyState, ListSkeleton, Skeleton, StatCard, StatCardSkeleton, Status,
} from '../../shared/ui';

/** Small confirm dialog used as the MatDialog example. */
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Delete “{{ data.name }}”?</h2>
    <mat-dialog-content>It disappears from your store right away. Past orders that include it stay as they are.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton mat-dialog-close>Keep product</button>
      <button matButton="filled" class="danger" [mat-dialog-close]="true">Delete product</button>
    </mat-dialog-actions>
  `,
  styles: `.danger { --mat-button-filled-container-color: var(--mat-sys-error); --mat-button-filled-label-text-color: var(--mat-sys-on-error); }`,
})
export class ConfirmDialog {
  protected readonly data = inject<{ name: string }>(MAT_DIALOG_DATA);
}

/** Living style guide: every building block in one place. */
@Component({
  selector: 'app-ui-kit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNativeDateAdapter()],
  imports: [
    ReactiveFormsModule, RouterLink,
    MatBadgeModule, MatButtonModule, MatButtonToggleModule, MatCardModule, MatCheckboxModule, MatChipsModule, MatDatepickerModule,
    MatDialogModule, MatDividerModule, MatFormFieldModule, MatIconModule, MatInputModule, MatListModule, MatProgressBarModule,
    MatProgressSpinnerModule, MatRadioModule, MatSelectModule, MatSlideToggleModule, MatTooltipModule,
    Alert, Avatar, ChartSkeleton, EmptyState, ListSkeleton, Skeleton, StatCard, StatCardSkeleton, Status,
  ],
  templateUrl: './ui-kit.html',
  styleUrl: './ui-kit.scss',
})
export class UiKit {
  private readonly toast = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  protected readonly sections = [
    { id: 'typography', label: 'Typography' },
    { id: 'color', label: 'Color roles' },
    { id: 'buttons', label: 'Buttons' },
    { id: 'chips', label: 'Chips & badges' },
    { id: 'cards', label: 'Cards' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'dialogs', label: 'Dialogs' },
    { id: 'forms', label: 'Form fields' },
    { id: 'progress', label: 'Progress' },
    { id: 'skeletons', label: 'Loading skeletons' },
    { id: 'tables', label: 'Tables' },
    { id: 'empty', label: 'Empty states' },
    { id: 'errors', label: 'Error pages' },
  ];

  protected readonly typeScale = [
    { role: 'display-small', sample: 'Run your store', font: 'Bricolage Grotesque' },
    { role: 'headline-medium', sample: 'Good morning, Andrea', font: 'Bricolage Grotesque' },
    { role: 'headline-small', sample: 'Recent orders', font: 'Bricolage Grotesque' },
    { role: 'title-large', sample: 'Best sellers', font: 'Bricolage Grotesque' },
    { role: 'title-medium', sample: 'Payout settings', font: 'Instrument Sans' },
    { role: 'body-large', sample: 'Orders placed before 2 PM ship the same day.', font: 'Instrument Sans' },
    { role: 'body-medium', sample: 'Used for table cells and secondary text.', font: 'Instrument Sans' },
    { role: 'label-large', sample: 'Save changes', font: 'Instrument Sans' },
    { role: 'body-small', sample: 'Timestamps and helper captions', font: 'Instrument Sans' },
  ];

  /** Material system color roles; swatches read the live tokens so they follow the theme. */
  protected readonly colorRoles = [
    { bg: 'primary', fg: 'on-primary' }, { bg: 'primary-container', fg: 'on-primary-container' },
    { bg: 'secondary-container', fg: 'on-secondary-container' }, { bg: 'tertiary-container', fg: 'on-tertiary-container' },
    { bg: 'surface', fg: 'on-surface' }, { bg: 'surface-container', fg: 'on-surface' },
    { bg: 'surface-container-highest', fg: 'on-surface-variant' }, { bg: 'inverse-surface', fg: 'inverse-on-surface' },
    { bg: 'error', fg: 'on-error' }, { bg: 'error-container', fg: 'on-error-container' },
  ];
  protected readonly appColors = [
    { bg: '--app-success-container', fg: '--app-on-success-container', name: 'success-container' },
    { bg: '--app-warning-container', fg: '--app-on-warning-container', name: 'warning-container' },
    { bg: '--app-shell', fg: '#fff', name: 'shell (brand panel)' },
    { bg: '--app-sun', fg: '#1b1b21', name: 'sun (highlight)' },
  ];

  protected readonly feedPreview = [
    { icon: 'bag', title: 'New order #1048', body: 'Miguel Santos ordered 3 items for ₱4,250', time: '2 min ago', read: false },
    { icon: 'check', title: 'Payout sent', body: '₱182,400 was sent to your bank', time: 'Yesterday', read: true },
  ];

  protected readonly breakpoints = [
    { name: 'Phones (under 768px)', shows: 'One card per order with number, total, customer, date and both statuses.' },
    { name: 'Tablets (768px+)', shows: 'mat-table with order, customer, payment, fulfillment and total. Date sits under the order number.' },
    { name: 'Desktops (1280px+)', shows: 'Adds date, item count and Ship button; channel and email at 1536px. Header sticks while scrolling.' },
  ];

  protected readonly errors = [
    { code: '404', name: 'Page not found', when: 'Bad or old link', link: '/error/404' },
    { code: '403', name: 'No access', when: 'Role lacks permission', link: '/error/403' },
    { code: '500', name: 'Server error', when: 'Something broke on the server', link: '/error/500' },
    { code: '503', name: 'Maintenance', when: 'Planned downtime', link: '/error/503' },
  ];

  /** Example of a field in its error state */
  protected readonly sku = new FormControl('ABC-12', () => ({ taken: true }));
  constructor() { this.sku.markAsTouched(); }

  protected readonly showReal = signal(false);
  protected readonly categories = ['Home & living', 'Bags', 'Lighting'];
  protected readonly filters = signal<string[]>(['Paid']);
  protected readonly cartBadge = signal(3);

  jump(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  fire(tone: ToastTone) {
    const copy: Record<ToastTone, [string, string]> = {
      info: ['New version available', 'Reload to get the latest dashboard.'],
      success: ['Product saved', 'Abaca table runner is now live in your store.'],
      warning: ['Payout delayed', 'Your bank is closed for the holiday. Expect it on Dec 26.'],
      danger: ['Payment failed', 'Card ending 4412 was declined. Update it in Billing.'],
    };
    this.toast.show(tone, copy[tone][0], { message: copy[tone][1] });
  }
  fireUndo() {
    this.toast.info('2 orders archived', { action: { label: 'Undo', run: () => this.toast.success('2 orders restored') }, duration: 7000 });
  }
  confirmDelete() {
    this.dialog.open(ConfirmDialog, { data: { name: 'Capiz shell lamp' }, width: '440px' }).afterClosed().subscribe((yes) => {
      if (yes) this.toast.success('Product deleted', { message: 'Capiz shell lamp was removed from your store.' });
    });
  }
}
