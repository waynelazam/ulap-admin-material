import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastService } from '../../core/toast.service';
import { EmptyState } from '../../shared/ui';
import { EmptyPageData } from './empty-pages';

/** Whole-page empty state. Copy comes from route data (see empty-pages.ts). */
@Component({
  selector: 'app-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyState, MatButtonModule, MatCardModule, RouterLink],
  template: `
    <div class="page">
      <h1 class="display">{{ d.title }}</h1>
      <mat-card appearance="outlined">
        <app-empty-state size="page" [icon]="d.icon" [title]="d.emptyTitle" [message]="d.message">
          @if (d.path === 'reports') {
            <a matButton="filled" routerLink="/dashboard">{{ d.cta }}</a>
          } @else {
            <button matButton="filled" (click)="act(d.cta)">{{ d.cta }}</button>
          }
          @if (d.secondary) { <button matButton="outlined" (click)="act(d.secondary)">{{ d.secondary }}</button> }
        </app-empty-state>
      </mat-card>
    </div>
  `,
})
export class Placeholder {
  private readonly toast = inject(ToastService);
  protected readonly d = inject(ActivatedRoute).snapshot.data as EmptyPageData;
  act(label: string) {
    this.toast.info(`${label} isn’t wired up yet`, { message: 'Connect this button to your form or API.' });
  }
}
