import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { NotificationsService } from '../core/notifications.service';

/**
 * Notification feed. Shown in a mat-menu on desktop and a MatBottomSheet on phones,
 * so it always has the full screen width to work with on small devices.
 */
@Component({
  selector: 'app-notifications-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatListModule, RouterLink],
  template: `
    <div class="head">
      <h2>Notifications @if (feed.unread()) { <span class="count tnum">{{ feed.unread() }} new</span> }</h2>
      <button matButton [disabled]="!feed.unread()" (click)="feed.markAllRead()">Mark all as read</button>
      @if (sheet) { <button matIconButton aria-label="Close" (click)="sheet.dismiss()"><mat-icon svgIcon="x" /></button> }
    </div>
    <mat-action-list class="list">
      @for (n of feed.items(); track n.id) {
        <button mat-list-item (click)="feed.markRead(n.id)" [class.unread]="!n.read" lines="3">
          <span matListItemIcon class="icon"><mat-icon [svgIcon]="n.icon" /></span>
          <span matListItemTitle class="title">{{ n.title }}</span>
          <span matListItemLine class="body">{{ n.body }}</span>
          <span matListItemLine class="time">{{ n.time }}</span>
          @if (!n.read) { <span matListItemMeta class="dot" aria-label="Unread"></span> }
        </button>
      }
    </mat-action-list>
    <a matButton class="all" routerLink="/ui-kit" fragment="notifications" (click)="done.emit(); sheet?.dismiss()">See all notifications</a>
  `,
  styles: `
    :host { display: flex; flex-direction: column; max-height: inherit; }
    .head { display: flex; align-items: center; gap: 4px; padding: 12px 8px 12px 20px; border-bottom: 1px solid var(--mat-sys-outline-variant); }
    h2 { flex: 1; font: var(--mat-sys-title-medium); font-weight: 650; }
    .count { margin-left: 6px; font: var(--mat-sys-body-medium); color: var(--mat-sys-on-surface-variant); }
    .list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0; }
    /* Let rows grow with wrapped text instead of clipping the timestamp */
    .list .mat-mdc-list-item { height: auto !important; padding-top: 12px; padding-bottom: 12px; }
    .list .mat-mdc-list-item-meta { align-self: center !important; margin-top: 0 !important; }
    .icon { display: grid !important; place-items: center; width: 40px !important; height: 40px !important; border-radius: 50%;
      background: var(--mat-sys-surface-container-high); color: var(--mat-sys-on-surface-variant); }
    .unread .icon { background: var(--mat-sys-primary-container); color: var(--mat-sys-on-primary-container); }
    .icon mat-icon { width: 20px; height: 20px; }
    .title { font-weight: 500; }
    .unread .title { font-weight: 700; }
    .body { white-space: normal !important; }
    .time { font: var(--mat-sys-body-small) !important; color: var(--mat-sys-outline) !important; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--mat-sys-primary); }
    .all { border-top: 1px solid var(--mat-sys-outline-variant); border-radius: 0; height: 52px; }
  `,
})
export class NotificationsPanel {
  protected readonly feed = inject(NotificationsService);
  protected readonly sheet = inject(MatBottomSheetRef, { optional: true });
  readonly done = output<void>();
}
