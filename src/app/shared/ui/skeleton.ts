import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';

/**
 * Skeleton primitive — grey placeholder shown while content loads.
 *   <app-skeleton />  <app-skeleton width="40%" />  <app-skeleton shape="circle" size="40" />
 *   <app-skeleton shape="block" height="220px" />
 * Wrap the loading region with aria-busy="true" and a visually hidden "Loading" label.
 */
@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    class: 'skeleton',
    '[style.width]': 'w()',
    '[style.height]': 'h()',
    '[style.border-radius]': 'r()',
  },
  template: '',
  styles: `:host { display: block; flex: none; }`,
})
export class Skeleton {
  readonly shape = input<'line' | 'circle' | 'block' | 'pill'>('line');
  readonly width = input<string>();
  readonly height = input<string>();
  readonly size = input(40, { transform: numberAttribute });

  protected readonly w = computed(() => (this.shape() === 'circle' ? `${this.size()}px` : (this.width() ?? '100%')));
  protected readonly h = computed(() =>
    this.shape() === 'circle' ? `${this.size()}px` : (this.height() ?? (this.shape() === 'block' ? '8rem' : this.shape() === 'pill' ? '24px' : '12px')),
  );
  protected readonly r = computed(
    () => ({ line: '6px', circle: '50%', block: 'var(--app-radius-control)', pill: '999px' })[this.shape()],
  );
}

/** Same footprint as <app-stat-card>, so nothing jumps when data arrives. */
@Component({
  selector: 'app-stat-card-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Skeleton],
  host: { 'aria-hidden': 'true' },
  template: `
    <app-skeleton width="45%" />
    <div class="row"><app-skeleton width="55%" height="36px" /><app-skeleton shape="block" width="96px" height="36px" /></div>
    <app-skeleton width="35%" height="10px" />
  `,
  styles: `
    :host { display: grid; gap: 16px; padding: 20px; border-radius: var(--app-radius-card);
      border: 1px solid var(--mat-sys-outline-variant); background: var(--mat-sys-surface-container-lowest); }
    .row { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  `,
})
export class StatCardSkeleton {}

/** Column-chart placeholder. */
@Component({
  selector: 'app-chart-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="bars">@for (h of bars; track $index) { <div class="skeleton bar" [style.height.%]="h"></div> }</div>
    <div class="labels">@for (h of bars; track $index) { <div class="skeleton label"></div> }</div>
  `,
  styles: `
    :host { display: block; }
    .bars { display: flex; align-items: flex-end; gap: 3%; height: 224px; padding-left: 40px; border-bottom: 1px solid var(--mat-sys-outline-variant); }
    .bar { flex: 1; border-radius: 6px 6px 0 0; }
    .labels { display: flex; gap: 3%; padding-left: 40px; margin-top: 8px; }
    .label { flex: 1; height: 8px; border-radius: 4px; }
  `,
})
export class ChartSkeleton {
  protected readonly bars = [42, 38, 50, 48, 54, 60, 57, 64, 68, 74, 86, 96];
}

/** Avatar + two lines + pill per row. For lists, feeds and phone table cards. */
@Component({
  selector: 'app-list-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Skeleton],
  host: { 'aria-hidden': 'true' },
  template: `
    @for (r of rowList(); track r) {
      <div class="row" [class.inset]="inset()">
        <app-skeleton shape="circle" [size]="36" />
        <div class="lines">
          <app-skeleton [width]="r % 2 ? '50%' : '62%'" />
          <app-skeleton [width]="r % 2 ? '30%' : '38%'" height="9px" />
        </div>
        <app-skeleton shape="pill" width="56px" height="22px" />
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .row { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--mat-sys-outline-variant); }
    .row:last-child { border-bottom: 0; }
    .row.inset { padding-inline: 20px; }
    .lines { flex: 1; display: grid; gap: 8px; }
  `,
})
export class ListSkeleton {
  readonly rows = input(4, { transform: numberAttribute });
  readonly inset = input(false, { transform: booleanAttribute });
  protected readonly rowList = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
