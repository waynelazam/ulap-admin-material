import { BreakpointObserver } from '@angular/cdk/layout';
import { SelectionModel } from '@angular/cdk/collections';
import { ChangeDetectionStrategy, Component, computed, effect, inject, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DemoMode, Fulfillment, Order, OrderPage, OrderQuery, OrdersApi, PaymentStatus, SortKey } from '../../core/orders.api';
import { ToastService } from '../../core/toast.service';
import { Avatar, EmptyState, ListSkeleton, Skeleton, Status, StatusTone } from '../../shared/ui';

const PAY_TONE: Record<PaymentStatus, StatusTone> = { Paid: 'neutral', Pending: 'warning', Refunded: 'danger' };
const FUL_TONE: Record<Fulfillment, StatusTone> = { Unfulfilled: 'warning', Shipped: 'primary', Delivered: 'neutral' };

/** A placeholder row shown while loading, so the table keeps its shape. */
interface SkeletonRow { skeleton: true; id: number }
type Row = Order | SkeletonRow;

/**
 * Orders — full mat-table.
 * Phones: one card per order. 768px+: core columns. 1280px+: adds date, items, Ship. 1536px+: adds channel and email.
 */
@Component({
  selector: 'app-orders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink, MatButtonModule, MatCardModule, MatCheckboxModule, MatFormFieldModule, MatIconModule, MatInputModule,
    MatPaginatorModule, MatProgressBarModule, MatSortModule, MatTableModule, MatTabsModule, MatTooltipModule,
    Avatar, EmptyState, ListSkeleton, Skeleton, Status,
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.scss',
})
export class Orders {
  private readonly api = inject(OrdersApi);
  private readonly toast = inject(ToastService);
  private readonly bp = inject(BreakpointObserver);

  protected readonly tabs = ['All', 'Unfulfilled', 'Shipped', 'Delivered', 'Refunded'] as const;
  protected readonly payTone = (s: PaymentStatus) => PAY_TONE[s];
  protected readonly fulTone = (s: Fulfillment) => FUL_TONE[s];
  protected readonly isSkeleton = (r: Row): r is SkeletonRow => 'skeleton' in r;
  protected readonly asOrder = (r: Row) => r as Order;
  protected readonly trackId = (_: number, r: Row) => r.id;

  // ---- responsive columns ----
  private readonly size = toSignal(
    this.bp.observe(['(min-width: 768px)', '(min-width: 1280px)', '(min-width: 1536px)']).pipe(
      map((s) => (s.breakpoints['(min-width: 1536px)'] ? 'xxl' : s.breakpoints['(min-width: 1280px)'] ? 'xl' : s.breakpoints['(min-width: 768px)'] ? 'md' : 'sm')),
    ),
    { initialValue: 'xl' },
  );
  protected readonly phone = computed(() => this.size() === 'sm');
  protected readonly wide = computed(() => this.size() === 'xl' || this.size() === 'xxl');
  /** Email under the customer name only on the widest screens */
  protected readonly xxl = computed(() => this.size() === 'xxl');
  protected readonly columns = computed(() => {
    const s = this.size();
    if (s === 'xxl') return ['select', 'number', 'date', 'customer', 'channel', 'items', 'payment', 'fulfillment', 'total', 'action'];
    if (s === 'xl') return ['select', 'number', 'date', 'customer', 'items', 'payment', 'fulfillment', 'total', 'action'];
    return ['select', 'number', 'customer', 'payment', 'fulfillment', 'total'];
  });

  // ---- query state ----
  protected readonly searchText = signal('');
  protected readonly search = signal('');
  protected readonly status = signal<OrderQuery['status']>('All');
  protected readonly sort = signal<SortKey>('date');
  protected readonly dir = signal<'asc' | 'desc'>('desc');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);

  /** ?demo=empty or ?demo=error previews those states (links in the UI kit). Remove in your app. */
  protected readonly demo = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((p) => (p.get('demo') as DemoMode) ?? 'normal')),
    { initialValue: 'normal' as DemoMode },
  );

  private readonly query = computed<OrderQuery>(() => ({
    search: this.search(), status: this.status(), sort: this.sort(), dir: this.dir(), page: this.page(), pageSize: this.pageSize(),
  }));

  protected readonly data = resource({
    params: () => ({ q: this.query(), demo: this.demo() }),
    loader: ({ params, abortSignal }) => this.api.list(params.q, abortSignal, params.demo),
  });

  private readonly last = signal<OrderPage | null>(null);
  protected readonly loaded = computed(() => this.last() !== null);
  protected readonly total = computed(() => this.last()?.total ?? 0);
  protected readonly counts = computed(() => this.last()?.counts);
  protected readonly noOrdersYet = computed(() => this.counts()?.All === 0 && !this.search());

  /** Rows for the table: real data, or skeleton placeholders while loading */
  protected readonly rows = computed<Row[]>(() =>
    this.data.isLoading()
      ? Array.from({ length: Math.min(this.pageSize(), 10) }, (_, i) => ({ skeleton: true, id: -i - 1 }))
      : this.data.hasValue() ? this.data.value().rows : [],
  );
  protected readonly orders = computed(() => (this.data.hasValue() && !this.data.isLoading() ? this.data.value().rows : []));

  protected readonly emptyTab: Record<OrderQuery['status'], { title: string; message: string }> = {
    All: { title: 'No orders', message: '' },
    Unfulfilled: { title: 'You’re all caught up', message: 'Every paid order has shipped. New orders will show up here.' },
    Shipped: { title: 'Nothing in transit', message: 'Orders you mark as shipped appear here until they’re delivered.' },
    Delivered: { title: 'No delivered orders yet', message: 'Orders move here once the courier confirms delivery.' },
    Refunded: { title: 'No refunds', message: 'Refunded orders will be listed here.' },
  };

  // ---- selection (CDK SelectionModel keyed by id) ----
  protected readonly selection = new SelectionModel<number>(true, []);
  protected readonly selectedCount = signal(0);
  protected readonly allOnPage = computed(() => {
    this.selectedCount();
    const o = this.orders();
    return o.length > 0 && o.every((r) => this.selection.isSelected(r.id));
  });
  protected readonly someOnPage = computed(() => {
    this.selectedCount();
    return !this.allOnPage() && this.orders().some((r) => this.selection.isSelected(r.id));
  });

  constructor() {
    effect(() => { if (this.data.hasValue()) this.last.set(this.data.value()); });
    this.selection.changed.subscribe(() => this.selectedCount.set(this.selection.selected.length));
  }

  private searchTimer?: ReturnType<typeof setTimeout>;
  onSearch(value: string) {
    this.searchText.set(value);
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.search.set(value); this.page.set(1); }, 300);
  }
  setStatus(s: OrderQuery['status']) { this.status.set(s); this.page.set(1); this.selection.clear(); }
  onSort(e: Sort) {
    this.sort.set((e.direction ? e.active : 'date') as SortKey);
    this.dir.set(e.direction || 'desc');
    this.page.set(1);
  }
  onPage(e: PageEvent) {
    this.pageSize.set(e.pageSize);
    this.page.set(e.pageIndex + 1);
  }
  toggleAll() {
    const ids = this.orders().map((o) => o.id);
    this.allOnPage() ? this.selection.deselect(...ids) : this.selection.select(...ids);
  }
  clearFilters() { this.searchText.set(''); this.search.set(''); this.setStatus('All'); }

  async shipSelected() {
    const ids = [...this.selection.selected];
    await this.api.markShipped(ids);
    this.selection.clear();
    this.data.reload();
    this.toast.success(`${ids.length} ${ids.length === 1 ? 'order' : 'orders'} marked as shipped`);
  }
  async shipOne(o: Order) {
    await this.api.markShipped([o.id]);
    this.data.reload();
    this.toast.success(`Order ${o.number} marked as shipped`);
  }
  exportSelected() {
    this.toast.success('Export ready', { message: `${this.selection.selected.length || this.total()} orders saved to orders.csv.` });
  }
  copyStoreLink() {
    navigator.clipboard?.writeText('https://ulapstore.ph').catch(() => {});
    this.toast.success('Store link copied', { message: 'ulapstore.ph is ready to paste.' });
  }

  peso(v: number) { return '₱' + v.toLocaleString('en-PH'); }
  when(d: Date) {
    const now = new Date();
    const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86_400_000);
    const time = d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
    if (days === 0) return `Today, ${time}`;
    if (days === 1) return `Yesterday, ${time}`;
    return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  }
}
