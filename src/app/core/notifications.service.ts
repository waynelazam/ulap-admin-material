import { Injectable, computed, signal } from '@angular/core';
import { IconName } from './icons';

export interface AppNotification {
  id: number;
  icon: IconName;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

/** Feed shown in the top bar bell. Swap the seed data for your API. */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  readonly items = signal<AppNotification[]>([
    { id: 1, icon: 'bag', title: 'New order #1048', body: 'Miguel Santos ordered 3 items for ₱4,250', time: '2 min ago', read: false },
    { id: 2, icon: 'alert', title: 'Low stock', body: 'Rattan tote bag has 4 units left', time: '38 min ago', read: false },
    { id: 3, icon: 'user', title: 'New customer', body: 'Bea Lim created an account', time: '1 h ago', read: false },
    { id: 4, icon: 'check', title: 'Payout sent', body: '₱182,400 was sent to your bank', time: 'Yesterday', read: true },
  ]);

  readonly unread = computed(() => this.items().filter((n) => !n.read).length);

  markRead(id: number) {
    this.items.update((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  markAllRead() {
    this.items.update((list) => list.map((n) => ({ ...n, read: true })));
  }
}
