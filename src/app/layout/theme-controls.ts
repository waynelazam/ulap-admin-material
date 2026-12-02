import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { ACCENTS, Accent, Mode, ThemeService } from '../core/theme.service';

/**
 * Theme picker. 'compact' for the top-bar menu / bottom sheet, 'full' for Settings (light + dark previews).
 * Appearance uses mat-button-toggle-group; colors are a radiogroup of swatches.
 */
@Component({
  selector: 'app-theme-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonToggleModule, MatIconModule],
  template: `
    <p class="label" id="mode-label">Appearance</p>
    <mat-button-toggle-group class="modes" [class.full]="layout() === 'full'" aria-labelledby="mode-label"
      [value]="theme.mode()" (change)="theme.setMode($event.value)" hideSingleSelectionIndicator>
      @for (m of modes; track m.id) {
        <mat-button-toggle [value]="m.id"><mat-icon [svgIcon]="m.icon" />{{ m.label }}</mat-button-toggle>
      }
    </mat-button-toggle-group>
    @if (theme.mode() === 'system') {
      <p class="hint">Following your device: {{ theme.isDark() ? 'dark' : 'light' }} right now.</p>
    }

    <p class="label colors-label" id="color-label">Theme color</p>
    @if (layout() === 'compact') {
      <div class="swatches" role="radiogroup" aria-labelledby="color-label">
        @for (a of accents; track a.id) {
          <button type="button" role="radio" class="swatch" [class.on]="theme.accent() === a.id"
            [attr.aria-checked]="theme.accent() === a.id" (click)="theme.setAccent(a.id)">
            <span class="dot" [style.background]="swatch(a)">
              @if (theme.accent() === a.id) { <mat-icon svgIcon="check" /> }
            </span>
            {{ a.name }}
          </button>
        }
      </div>
    } @else {
      <div class="cards" role="radiogroup" aria-labelledby="color-label">
        @for (a of accents; track a.id) {
          <button type="button" role="radio" class="card" [class.on]="theme.accent() === a.id"
            [attr.aria-checked]="theme.accent() === a.id" (click)="theme.setAccent(a.id)">
            <div class="previews" aria-hidden="true">
              @for (dark of [false, true]; track dark) {
                <div class="preview" [class.dark]="dark">
                  <div class="rail"><i [style.background]="dark ? a.dark : a.light"></i></div>
                  <div class="pane">
                    <b></b><b class="short"></b>
                    <div class="mini">
                      @for (h of [40, 65, 50, 85]; track $index) { <s [style.height.%]="h" [style.background]="dark ? a.dark : a.light"></s> }
                      <u [style.background]="dark ? a.dark : a.light"></u>
                    </div>
                  </div>
                </div>
              }
            </div>
            <div class="meta">
              <span class="dot small" [style.background]="swatch(a)"></span>
              <span class="names"><strong>{{ a.name }}</strong><small>{{ a.description }}</small></span>
              @if (theme.accent() === a.id) { <mat-icon svgIcon="check-circle" class="tick" /> }
            </div>
          </button>
        }
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .label { font: var(--mat-sys-title-small); margin-bottom: 8px; }
    .colors-label { margin-top: 20px; }
    .hint { margin-top: 8px; font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); }
    .modes { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); }
    .modes mat-icon { width: 16px; height: 16px; margin-right: 6px; vertical-align: -3px; }
    .modes.full { max-width: 480px; }

    .swatches { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .swatch { display: grid; justify-items: center; gap: 6px; padding: 10px 4px; border: 0; border-radius: var(--app-radius-control);
      background: transparent; color: var(--mat-sys-on-surface-variant); font: var(--mat-sys-label-medium); cursor: pointer; }
    .swatch:hover { background: var(--mat-sys-surface-container-high); }
    .swatch.on { background: var(--mat-sys-secondary-container); color: var(--mat-sys-on-secondary-container); font-weight: 650; }
    .dot { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: var(--mat-sys-on-primary); }
    .swatch.on .dot { box-shadow: 0 0 0 2px var(--mat-sys-surface-container), 0 0 0 4px var(--mat-sys-on-surface); }
    .dot mat-icon { width: 16px; height: 16px; }
    .dot.small { width: 16px; height: 16px; flex: none; }

    .cards { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); }
    .card { padding: 0; overflow: hidden; text-align: left; cursor: pointer; border-radius: var(--app-radius-card);
      border: 2px solid var(--mat-sys-outline-variant); background: var(--mat-sys-surface-container-lowest); color: inherit; font: inherit; }
    .card:hover { border-color: var(--mat-sys-outline); }
    .card.on { border-color: var(--mat-sys-primary); }
    .previews { display: grid; grid-template-columns: 1fr 1fr; }
    .preview { display: flex; gap: 6px; height: 92px; padding: 10px; background: #f4f3fa; }
    .preview.dark { background: #111318; }
    .rail { width: 16px; border-radius: 4px; background: #e6e5ee; padding-top: 6px; }
    .dark .rail { background: #1d2026; }
    .rail i { display: block; margin: 0 auto; width: 8px; height: 4px; border-radius: 2px; }
    .pane { flex: 1; display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: 4px; background: #fff; }
    .dark .pane { background: #1d2026; }
    .pane b { display: block; height: 6px; width: 75%; border-radius: 3px; background: #dcdbe4; }
    .dark .pane b { background: #3a3e46; }
    .pane b.short { width: 50%; }
    .mini { margin-top: auto; display: flex; align-items: flex-end; gap: 4px; height: 24px; }
    .mini s { width: 8px; border-radius: 2px 2px 0 0; }
    .mini u { margin-left: auto; width: 28px; height: 12px; border-radius: 3px; }
    .meta { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-top: 1px solid var(--mat-sys-outline-variant); }
    .names { flex: 1; display: grid; }
    .names strong { font: var(--mat-sys-title-small); }
    .names small { font: var(--mat-sys-body-small); color: var(--mat-sys-on-surface-variant); }
    .tick { color: var(--mat-sys-primary); width: 20px; height: 20px; }
  `,
})
export class ThemeControls {
  protected readonly theme = inject(ThemeService);
  readonly layout = input<'compact' | 'full'>('compact');
  protected readonly accents = ACCENTS;
  protected readonly modes: { id: Mode; label: string; icon: string }[] = [
    { id: 'light', label: 'Light', icon: 'sun' },
    { id: 'dark', label: 'Dark', icon: 'moon' },
    { id: 'system', label: 'System', icon: 'monitor' },
  ];
  protected swatch(a: Accent) { return this.theme.isDark() ? a.dark : a.light; }
}

/** Phone version of the theme picker, opened in a MatBottomSheet. */
@Component({
  selector: 'app-theme-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ThemeControls, MatButtonModule, MatIconModule, RouterLink],
  template: `
    <div class="head">
      <h2>Theme</h2>
      <button matIconButton aria-label="Close" (click)="ref?.dismiss()"><mat-icon svgIcon="x" /></button>
    </div>
    <app-theme-controls />
    <a matButton routerLink="/settings" class="more" (click)="ref?.dismiss()">More appearance settings</a>
  `,
  styles: `
    :host { display: block; padding: 8px 20px 20px; }
    .head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    h2 { font: var(--mat-sys-title-large); }
    .more { width: 100%; margin-top: 16px; }
  `,
})
export class ThemeSheet {
  protected readonly ref = inject(MatBottomSheetRef, { optional: true });
}
