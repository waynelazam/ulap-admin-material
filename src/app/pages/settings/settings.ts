import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { ThemeControls } from '../../layout/theme-controls';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, ThemeControls],
  template: `
    <div class="page narrow">
      <div>
        <h1 class="display">Settings</h1>
        <p class="muted sub">Changes save automatically on this device.</p>
      </div>
      <mat-card appearance="outlined">
        <mat-card-header>
          <mat-card-title>Appearance</mat-card-title>
          <mat-card-subtitle>Pick a color and a mode. Every color comes with a dark version built from the same Material palette.</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content><app-theme-controls layout="full" /></mat-card-content>
      </mat-card>
    </div>
  `,
  styles: `
    .narrow { max-width: 1040px; }
    .sub { margin-top: 4px; }
    mat-card-header { padding: 20px 20px 4px; }
    mat-card-title { font: var(--mat-sys-title-large); font-family: var(--mat-sys-headline-small-font); font-weight: 650; }
    mat-card-content { padding: 16px 20px 20px !important; }
  `,
})
export class Settings {}
