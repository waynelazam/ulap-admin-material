import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

/** Tiny trend line for KPI cards. Color comes from CSS `color`. */
@Component({
  selector: 'app-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" preserveAspectRatio="none">
      <path [attr.d]="area()" fill="currentColor" opacity="0.12" />
      <path [attr.d]="line()" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
        stroke-linejoin="round" vector-effect="non-scaling-stroke" />
    </svg>
  `,
  styles: `:host { display: block; } svg { width: 100%; height: 100%; overflow: visible; }`,
})
export class Sparkline {
  readonly data = input.required<number[]>();
  protected readonly w = 120;
  protected readonly h = 36;
  private readonly pts = computed(() => {
    const d = this.data(), min = Math.min(...d), span = Math.max(...d) - min || 1;
    return d.map((v, i) => [(i / (d.length - 1)) * this.w, this.h - 2 - ((v - min) / span) * (this.h - 4)]);
  });
  protected readonly line = computed(() => this.pts().map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' '));
  protected readonly area = computed(() => `${this.line()} L${this.w},${this.h} L0,${this.h} Z`);
}

export interface BarDatum { label: string; value: number }

/** Single-series column chart with hover/focus tooltip. Dependency-free SVG on Material color tokens. */
@Component({
  selector: 'app-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" role="img" [attr.aria-label]="ariaLabel()" (mouseleave)="active.set(null)">
      @for (g of grid(); track g.y) {
        <line [attr.x1]="PAD_L" [attr.x2]="W" [attr.y1]="g.y" [attr.y2]="g.y" class="grid" />
        <text [attr.x]="PAD_L - 8" [attr.y]="g.y + 4" text-anchor="end" class="tick">{{ g.label }}</text>
      }
      @for (b of bars(); track b.label; let i = $index) {
        <g tabindex="0" (mouseenter)="active.set(i)" (focus)="active.set(i)" (blur)="active.set(null)"
          [attr.aria-label]="b.label + ': ' + format()(b.value)">
          <rect [attr.x]="b.slotX" [attr.y]="PAD_T" [attr.width]="b.slotW" [attr.height]="plotH" rx="6"
            [class]="active() === i ? 'hit on' : 'hit'" />
          <path [attr.d]="b.path" [class]="active() === null || active() === i ? 'bar' : 'bar dim'" />
          <text [attr.x]="b.cx" [attr.y]="H - 6" text-anchor="middle" class="tick">{{ b.label }}</text>
        </g>
      }
    </svg>
    @if (active() !== null) {
      @let b = bars()[active()!];
      <div class="tip" [style.left.%]="(b.cx / W) * 100" [style.top.%]="(b.y / H) * 100 - 2">
        <span class="tip-label">{{ b.label }}</span>
        <span class="tip-value tnum">{{ format()(b.value) }}</span>
      </div>
    }
  `,
  styles: `
    :host { display: block; position: relative; }
    svg { width: 100%; height: auto; display: block; }
    g { outline: none; }
    .grid { stroke: var(--mat-sys-outline-variant); stroke-width: 1; }
    .tick { fill: var(--mat-sys-on-surface-variant); font: 11px var(--mat-sys-body-small-font); font-variant-numeric: tabular-nums; }
    .hit { fill: transparent; } .hit.on { fill: var(--mat-sys-surface-container-high); }
    .bar { fill: var(--mat-sys-primary); transition: fill 120ms; }
    .bar.dim { fill: color-mix(in oklab, var(--mat-sys-primary) 38%, var(--mat-sys-surface)); }
    .tip { position: absolute; transform: translate(-50%, -100%); pointer-events: none; padding: 8px 12px;
      border-radius: 10px; background: var(--mat-sys-inverse-surface); color: var(--mat-sys-inverse-on-surface);
      box-shadow: var(--mat-sys-level2); display: grid; white-space: nowrap; }
    .tip-label { font: var(--mat-sys-label-small); opacity: 0.75; }
    .tip-value { font: var(--mat-sys-title-small); }
  `,
})
export class BarChart {
  readonly data = input.required<BarDatum[]>();
  readonly format = input<(v: number) => string>((v) => v.toLocaleString());
  readonly ariaLabel = input('Bar chart');

  protected readonly W = 640;
  protected readonly H = 240;
  protected readonly PAD_L = 44;
  protected readonly PAD_T = 12;
  protected readonly plotH = this.H - this.PAD_T - 26;
  protected readonly active = signal<number | null>(null);

  private readonly max = computed(() => {
    const m = Math.max(...this.data().map((d) => d.value));
    const mag = Math.pow(10, Math.floor(Math.log10(m)));
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * mag >= m)! * mag;
  });
  protected readonly grid = computed(() =>
    [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: this.PAD_T + this.plotH * (1 - f),
      label: Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(this.max() * f),
    })),
  );
  protected readonly bars = computed(() => {
    const d = this.data();
    const slotW = (this.W - this.PAD_L) / d.length;
    const barW = Math.min(28, slotW * 0.56);
    const base = this.PAD_T + this.plotH;
    return d.map((row, i) => {
      const slotX = this.PAD_L + i * slotW, cx = slotX + slotW / 2;
      const h = Math.max(2, (row.value / this.max()) * this.plotH);
      const x = cx - barW / 2, y = base - h, r = Math.min(4, h);
      const path = `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${base} Z`;
      return { ...row, slotX, slotW, cx, y, path };
    });
  });
}
