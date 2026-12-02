import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { map } from 'rxjs';
import { Logo } from '../../layout/logo';

interface ErrorCopy {
  code: string;
  title: string;
  message: string;
  /** Primary action */
  cta?: { label: string; link: string };
  /** Show "Try again" (reload) instead of "Go back" */
  retry?: boolean;
  hint?: string;
}

const COPY: Record<string, ErrorCopy> = {
  '404': {
    code: '404',
    title: 'This page doesn’t exist',
    message: 'The link may be old or mistyped. Check the address, or head back to the dashboard.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
  },
  '403': {
    code: '403',
    title: 'You don’t have access to this page',
    message: 'Your role doesn’t include this section. Ask a store owner to change your permissions.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
    hint: 'Signed in as a Store manager',
  },
  '500': {
    code: '500',
    title: 'Something broke on our side',
    message: 'The server hit an error while loading this page. Your data is safe. Try again in a moment.',
    cta: { label: 'Go to dashboard', link: '/dashboard' },
    retry: true,
    hint: 'Error ID: 7f3c-21ab',
  },
  '503': {
    code: '503',
    title: 'Down for scheduled maintenance',
    message: 'We’re upgrading the admin and will be back by 3:00 AM. Your storefront stays open and keeps taking orders.',
    retry: true,
    hint: 'Started 1:00 AM, Philippine time',
  },
};

/**
 * Full-screen error page. Route: /error/:code (404, 403, 500, 503). Unknown URLs land on 404.
 * Edit COPY above to change the wording.
 */
@Component({
  selector: 'app-error-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, Logo],
  template: `
    <div class="wrap">
      <header><a routerLink="/dashboard" aria-label="Ulap home"><app-logo /></a></header>
      <main>
        <div class="grid">
          <div class="art" aria-hidden="true">
            <p class="code">{{ e().code }}</p>
            <svg class="star" viewBox="-12 -12 24 24">
              <path d="M0 -10c.9 5.4 4.6 9.1 10 10-5.4.9-9.1 4.6-10 10-.9-5.4-4.6-9.1-10-10 5.4-.9 9.1-4.6 10-10z" />
            </svg>
            <div class="bar"></div>
          </div>
          <div>
            <p class="eyebrow">Error {{ e().code }}</p>
            <h1>{{ e().title }}</h1>
            <p class="msg">{{ e().message }}</p>
            <div class="actions">
              @if (e().cta; as cta) { <a matButton="filled" [routerLink]="cta.link">{{ cta.label }}</a> }
              @if (e().retry) {
                <button [matButton]="e().cta ? 'outlined' : 'filled'" (click)="reload()">Try again</button>
              } @else {
                <button matButton="outlined" (click)="back()">Go back</button>
              }
            </div>
            @if (e().hint) { <p class="hint tnum">{{ e().hint }}</p> }
          </div>
        </div>
      </main>
    </div>
  `,
  styles: `
    .wrap { min-height: 100dvh; display: flex; flex-direction: column; background: var(--mat-sys-surface); }
    header { padding: 20px 24px; }
    main { flex: 1; display: flex; align-items: center; padding: 0 24px 64px; }
    .grid { width: 100%; max-width: 1040px; margin: 0 auto; display: grid; gap: 40px; align-items: center; }
    @media (min-width: 768px) { .grid { grid-template-columns: 1fr 1.1fr; } .art { order: 2; } }
    .art { position: relative; user-select: none; }
    .code { font-family: var(--mat-sys-display-large-font); font-weight: 700; line-height: 1; letter-spacing: -0.05em;
      font-size: clamp(7rem, 26vw, 15rem); color: var(--mat-sys-on-surface); }
    .star { position: absolute; top: -8px; right: 8%; width: 18%; max-width: 80px; fill: var(--app-sun); }
    .bar { margin-top: 8px; height: 8px; width: 66%; border-radius: 999px; background: var(--mat-sys-primary); }
    .eyebrow { font: var(--mat-sys-label-large); color: var(--mat-sys-primary); }
    h1 { margin-top: 8px; font: var(--mat-sys-display-small); font-weight: 650; letter-spacing: -0.02em; text-wrap: balance; }
    .msg { margin-top: 16px; max-width: 440px; font: var(--mat-sys-body-large); color: var(--mat-sys-on-surface-variant); }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
    .actions a, .actions button { height: 48px; padding: 0 24px; }
    .hint { margin-top: 24px; font: var(--mat-sys-body-small); color: var(--mat-sys-outline); }
  `,
})
export class ErrorPage {
  private readonly location = inject(Location);
  private readonly code = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('code') ?? '404')), {
    initialValue: '404',
  });
  protected readonly e = computed(() => COPY[this.code()] ?? COPY['404']);

  back() { this.location.back(); }
  reload() { location.reload(); }
}
