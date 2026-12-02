import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import {
  Alert, Avatar, BarChart, BarDatum, ChartSkeleton, ListSkeleton, Skeleton, StatCard, StatCardSkeleton, Status, StatusTone,
} from '../../shared/ui';

type OrderStatus = 'Paid' | 'Pending' | 'Shipped' | 'Refunded';
interface Order { id: string; customer: string; items: number; total: number; status: OrderStatus; date: string }

const STATUS_TONE: Record<OrderStatus, StatusTone> = { Paid: 'success', Pending: 'warning', Shipped: 'primary', Refunded: 'danger' };
const peso = (v: number) => '₱' + v.toLocaleString('en-PH', { maximumFractionDigits: 0 });

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink, MatButtonModule, MatButtonToggleModule, MatCardModule, MatIconModule, MatProgressBarModule, MatTableModule,
    MatTooltipModule, Alert, Avatar, BarChart, ChartSkeleton, ListSkeleton, Skeleton, StatCard, StatCardSkeleton, Status,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  protected readonly peso = peso;
  protected readonly tone = (s: OrderStatus) => STATUS_TONE[s];

  protected readonly today = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' });
  protected readonly greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  })();
  protected readonly firstName = computed(() => this.auth.user()?.name.split(' ')[0] ?? 'there');

  /** True while data loads; every section swaps to its skeleton. */
  protected readonly loading = signal(true);
  constructor() { this.load(); }
  /** Simulated fetch. Replace with your API calls. */
  load() {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1400);
  }

  protected readonly range = signal<'7d' | '30d' | '12m'>('12m');
  private readonly series: Record<'7d' | '30d' | '12m', BarDatum[]> = {
    '7d': [
      { label: 'Wed', value: 38200 }, { label: 'Thu', value: 41800 }, { label: 'Fri', value: 52600 },
      { label: 'Sat', value: 67400 }, { label: 'Sun', value: 59100 }, { label: 'Mon', value: 36900 }, { label: 'Tue', value: 44300 },
    ],
    '30d': [
      { label: 'Wk 1', value: 248000 }, { label: 'Wk 2', value: 281500 }, { label: 'Wk 3', value: 266200 },
      { label: 'Wk 4', value: 312900 }, { label: 'Wk 5', value: 171400 },
    ],
    '12m': [
      { label: 'Jan', value: 612000 }, { label: 'Feb', value: 584000 }, { label: 'Mar', value: 701000 },
      { label: 'Apr', value: 688000 }, { label: 'May', value: 742000 }, { label: 'Jun', value: 806000 },
      { label: 'Jul', value: 779000 }, { label: 'Aug', value: 851000 }, { label: 'Sep', value: 902000 },
      { label: 'Oct', value: 968000 }, { label: 'Nov', value: 1142000 }, { label: 'Dec', value: 1280000 },
    ],
  };
  protected readonly revenue = computed(() => this.series[this.range()]);
  protected readonly revenueTotal = computed(() => this.revenue().reduce((a, d) => a + d.value, 0));

  protected readonly orders = signal<Order[]>([
    { id: '#1048', customer: 'Miguel Santos', items: 3, total: 4250, status: 'Paid', date: 'Today, 5:41 AM' },
    { id: '#1047', customer: 'Bea Lim', items: 1, total: 1890, status: 'Pending', date: 'Today, 2:12 AM' },
    { id: '#1046', customer: 'Carlo Mendoza', items: 5, total: 9760, status: 'Shipped', date: 'Yesterday' },
    { id: '#1045', customer: 'Joanna Cruz', items: 2, total: 3120, status: 'Paid', date: 'Yesterday' },
    { id: '#1044', customer: 'Paolo Villanueva', items: 1, total: 2450, status: 'Refunded', date: 'Nov 30' },
  ]);
  protected readonly columns = ['order', 'customer', 'status', 'total', 'action'];

  protected readonly topProducts = [
    { name: 'Rattan tote bag', sold: 312, stock: 4 },
    { name: 'Abaca table runner', sold: 248, stock: 56 },
    { name: 'Capiz shell lamp', sold: 191, stock: 23 },
    { name: 'Woven placemats, set of 4', sold: 164, stock: 87 },
  ];
  protected readonly maxSold = Math.max(...this.topProducts.map((p) => p.sold));

  exportReport() {
    this.toast.success('Report exported', { message: 'sales-dec-2026.csv is in your downloads.' });
  }

  markShipped(o: Order) {
    const prev = o.status;
    this.setStatus(o.id, 'Shipped');
    this.toast.success(`Order ${o.id} marked as shipped`, {
      action: { label: 'Undo', run: () => { this.setStatus(o.id, prev); this.toast.info(`Order ${o.id} restored`); } },
    });
  }
  private setStatus(id: string, status: OrderStatus) {
    this.orders.update((list) => list.map((o) => (o.id === id ? { ...o, status } : o)));
  }
}
