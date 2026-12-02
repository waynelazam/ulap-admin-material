import { Injectable } from '@angular/core';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type Fulfillment = 'Unfulfilled' | 'Shipped' | 'Delivered';
export type Channel = 'Online store' | 'Shopee' | 'Lazada' | 'Instagram';

export interface Order {
  id: number;
  number: string;
  date: Date;
  customer: string;
  email: string;
  channel: Channel;
  items: number;
  total: number;
  payment: PaymentStatus;
  fulfillment: Fulfillment;
}

export type SortKey = 'number' | 'date' | 'customer' | 'items' | 'total';

export interface OrderQuery {
  search: string;
  status: 'All' | 'Unfulfilled' | 'Shipped' | 'Delivered' | 'Refunded';
  sort: SortKey;
  dir: 'asc' | 'desc';
  page: number;
  pageSize: number;
}

/** Demo switch so you can preview the table's zero-content and error states. */
export type DemoMode = 'normal' | 'empty' | 'error';

export interface OrderPage {
  rows: Order[];
  total: number;
  counts: Record<OrderQuery['status'], number>;
}

const FIRST = ['Miguel', 'Bea', 'Carlo', 'Joanna', 'Paolo', 'Rina', 'Andre', 'Kristine', 'Luis', 'Patricia', 'Enzo', 'Camille', 'Rafael', 'Nicole', 'Gabriel', 'Isabel'];
const LAST = ['Santos', 'Lim', 'Mendoza', 'Cruz', 'Villanueva', 'Tan', 'Reyes', 'Garcia', 'Bautista', 'Aquino', 'Ramos', 'Torres', 'Dela Cruz', 'Navarro'];
const CHANNELS: Channel[] = ['Online store', 'Online store', 'Shopee', 'Lazada', 'Instagram'];

/** Deterministic pseudo-random so the demo data is the same on every load. */
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function seed(): Order[] {
  const r = rng(42);
  const now = new Date();
  return Array.from({ length: 128 }, (_, i) => {
    const first = FIRST[Math.floor(r() * FIRST.length)];
    const last = LAST[Math.floor(r() * LAST.length)];
    const age = i * 0.37 + r() * 0.3; // days ago
    const pay: PaymentStatus = r() < 0.06 ? 'Refunded' : age < 1.2 && r() < 0.5 ? 'Pending' : 'Paid';
    const ful: Fulfillment = pay !== 'Paid' ? 'Unfulfilled' : age < 2 ? 'Unfulfilled' : age < 6 ? 'Shipped' : 'Delivered';
    const items = 1 + Math.floor(r() * 5);
    return {
      id: 1048 - i,
      number: `#${1048 - i}`,
      date: new Date(now.getTime() - age * 86_400_000),
      customer: `${first} ${last}`,
      email: `${first}.${last.replace(' ', '')}`.toLowerCase() + '@mail.ph',
      channel: CHANNELS[Math.floor(r() * CHANNELS.length)],
      items,
      total: Math.round((items * (450 + r() * 1800)) / 10) * 10,
      payment: pay,
      fulfillment: ful,
    };
  });
}

/**
 * Mock orders endpoint with server-style filtering, sorting and paging.
 * Replace `list()` with an HttpClient call; the component code stays the same.
 */
@Injectable({ providedIn: 'root' })
export class OrdersApi {
  private readonly db = seed();

  async list(q: OrderQuery, signal?: AbortSignal, mode: DemoMode = 'normal'): Promise<OrderPage> {
    await delay(650, signal); // network latency so the skeleton is visible
    if (mode === 'error') throw new Error('503 Service Unavailable');
    if (mode === 'empty') {
      return { rows: [], total: 0, counts: { All: 0, Unfulfilled: 0, Shipped: 0, Delivered: 0, Refunded: 0 } };
    }

    const term = q.search.trim().toLowerCase();
    const searched = term
      ? this.db.filter((o) => o.number.includes(term) || o.customer.toLowerCase().includes(term) || o.email.includes(term))
      : this.db;

    const match = (o: Order, s: OrderQuery['status']) =>
      s === 'All' ? true : s === 'Refunded' ? o.payment === 'Refunded' : o.fulfillment === s && o.payment !== 'Refunded';

    const counts = Object.fromEntries(
      (['All', 'Unfulfilled', 'Shipped', 'Delivered', 'Refunded'] as const).map((s) => [s, searched.filter((o) => match(o, s)).length]),
    ) as OrderPage['counts'];

    const dir = q.dir === 'asc' ? 1 : -1;
    const rows = searched
      .filter((o) => match(o, q.status))
      .sort((a, b) => {
        const k = q.sort === 'number' ? 'id' : q.sort;
        const av = a[k], bv = b[k];
        return (av < bv ? -1 : av > bv ? 1 : 0) * dir;
      });

    const start = (q.page - 1) * q.pageSize;
    return { rows: rows.slice(start, start + q.pageSize), total: rows.length, counts };
  }

  async markShipped(ids: number[]) {
    await delay(300);
    this.db.forEach((o) => { if (ids.includes(o.id) && o.fulfillment === 'Unfulfilled' && o.payment === 'Paid') o.fulfillment = 'Shipped'; });
  }
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal?.addEventListener('abort', () => { clearTimeout(t); rej(new DOMException('Aborted', 'AbortError')); });
  });
}
