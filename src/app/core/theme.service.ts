import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';

export type AccentId = 'cobalt' | 'lagoon' | 'fern' | 'ube' | 'rosewood' | 'graphite';
export type Mode = 'light' | 'dark' | 'system';

export interface Accent {
  id: AccentId;
  name: string;
  /** Seed color the Material palette was generated from */
  seed: string;
  /** Swatch colors only (primary tone 40 / tone 80). The real theme lives in styles.scss. */
  light: string;
  dark: string;
  description: string;
}

/** Keep in sync with the palettes in src/styles/palettes and the $accents map in styles.scss */
export const ACCENTS: Accent[] = [
  { id: 'cobalt', name: 'Cobalt', seed: '#3049c9', light: '#3851d0', dark: '#bac3ff', description: 'Calm blue, the default' },
  { id: 'lagoon', name: 'Lagoon', seed: '#0e706c', light: '#006a66', dark: '#83d4cf', description: 'Deep sea teal' },
  { id: 'fern', name: 'Fern', seed: '#3a6f44', light: '#34693f', dark: '#9bd4a0', description: 'Soft forest green' },
  { id: 'ube', name: 'Ube', seed: '#674c99', light: '#6b509d', dark: '#d4bbff', description: 'Muted purple yam' },
  { id: 'rosewood', name: 'Rosewood', seed: '#a2435a', light: '#9c3e56', dark: '#ffb2bf', description: 'Dusty rose' },
  { id: 'graphite', name: 'Graphite', seed: '#475569', light: '#515f74', dark: '#b9c7df', description: 'Neutral slate grey' },
];

const KEY = 'ulap.theme';

/**
 * Theme state. Writes data-accent and data-mode on <html>; styles.scss does the rest.
 * The same logic runs in a tiny script in index.html so the saved theme applies before Angular starts.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');

  readonly accent = signal<AccentId>('cobalt');
  readonly mode = signal<Mode>('system');
  private readonly systemDark = signal(this.media?.matches ?? false);

  /** The mode actually on screen once 'system' is resolved */
  readonly isDark = computed(() => (this.mode() === 'system' ? this.systemDark() : this.mode() === 'dark'));
  readonly current = computed(() => ACCENTS.find((a) => a.id === this.accent())!);

  constructor() {
    const saved = this.read();
    if (saved) {
      if (ACCENTS.some((a) => a.id === saved.accent)) this.accent.set(saved.accent);
      if (['light', 'dark', 'system'].includes(saved.mode)) this.mode.set(saved.mode);
    }
    this.media?.addEventListener?.('change', (e) => this.systemDark.set(e.matches));

    let first = true;
    effect(() => {
      const root = this.doc.documentElement;
      // Fade colors on user changes, never on first paint
      if (!first) {
        root.classList.add('theme-transition');
        setTimeout(() => root.classList.remove('theme-transition'), 250);
      }
      first = false;
      root.dataset['accent'] = this.accent();
      root.dataset['mode'] = this.isDark() ? 'dark' : 'light';
      this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', this.isDark() ? '#111318' : '#fbf8ff');
      try { localStorage.setItem(KEY, JSON.stringify({ accent: this.accent(), mode: this.mode() })); } catch {}
    });
  }

  setAccent(id: AccentId) { this.accent.set(id); }
  setMode(mode: Mode) { this.mode.set(mode); }

  private read(): { accent: AccentId; mode: Mode } | null {
    try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; }
  }
}
