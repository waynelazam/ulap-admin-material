import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Sparkline } from './charts';

/**
 * KPI card on mat-card.
 * <app-stat-card label="Revenue" value="₱1.28M" [delta]="12.4" [trend]="[…]" period="vs last month" />
 * Add `invert` when a drop is good news (e.g. refund rate).
 */
@Component({
  selector: 'app-stat-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, MatIconModule, Sparkline],
  template: `
    <mat-card appearance="outlined">
      <mat-card-content>
        <p class="label">{{ label() }}</p>
        <div class="row">
          <p class="value tnum">{{ value() }}</p>
          @if (trend(); as t) { <app-sparkline [data]="t" class="spark" [class.bad]="!good()" /> }
        </div>
        @if (delta() !== undefined) {
          <p class="delta">
            <span class="change tnum" [class.bad]="!good()">
              <mat-icon [svgIcon]="up() ? 'arrow-up' : 'arrow-down'" />{{ up() ? '+' : '' }}{{ delta() }}%
            </span>
            <span class="muted">{{ period() }}</span>
          </p>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    :host { display: block; }
    mat-card { height: 100%; }
    mat-card-content { padding: 20px !important; }
    .label { font: var(--mat-sys-title-small); color: var(--mat-sys-on-surface-variant); }
    .row { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-top: 8px; }
    .value { font: var(--mat-sys-headline-medium); font-weight: 650; letter-spacing: -0.02em; white-space: nowrap; }
    .spark { width: 96px; min-width: 48px; flex-shrink: 1; height: 36px; margin-bottom: 6px; color: var(--app-success); }
    .spark.bad, .change.bad { color: var(--mat-sys-error); }
    .delta { display: flex; align-items: center; gap: 6px; margin-top: 12px; font: var(--mat-sys-body-small); }
    .change { display: inline-flex; align-items: center; gap: 2px; font-weight: 650; color: var(--app-success); }
    .change mat-icon { width: 14px; height: 14px; }
  `,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input<number>();
  readonly period = input('vs last period');
  readonly trend = input<number[]>();
  readonly invert = input(false, { transform: booleanAttribute });
  protected readonly up = computed(() => (this.delta() ?? 0) >= 0);
  protected readonly good = computed(() => this.up() !== this.invert());
}
