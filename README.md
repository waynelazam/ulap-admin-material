# Ulap Admin — Angular Material

The same admin template as the Tailwind edition, built with **Angular 22 + Angular Material 3**
(standalone components, signals, new control flow). No Tailwind: styling is Material's design tokens plus small SCSS files.

**Live demo:** https://waynelazam.github.io/ulap-admin-material/. Sign in with any email and a 6+ character password.

## Deploy to GitHub Pages

This repo ships with `.github/workflows/deploy.yml`. On every push to `main` it installs, builds and publishes the site.

1. Push this repo to GitHub as **`ulap-admin-material`** (any name works; the workflow reads it).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` (or run the workflow from the Actions tab). The site appears at `https://waynelazam.github.io/ulap-admin-material/`.

## Run it

```bash
npm install
npm start          # http://localhost:4200  — sign in with any email + 6-char password
npm run build      # static files in dist/ulap-admin-material/browser
```

## Which Material components are used where

| Screen / block | Material & CDK |
|---|---|
| App shell | `mat-sidenav` (side ≥1024px, slide-over below), `mat-toolbar`, `mat-nav-list`, `matBadge`, `mat-menu`, `matTooltip`, CDK `BreakpointObserver` |
| Notifications | `mat-menu` on tablets/desktops, **`MatBottomSheet` on phones**, `mat-action-list` rows |
| Theme picker | `mat-menu` / `MatBottomSheet`, `mat-button-toggle-group` |
| Login | `mat-form-field` (outline), `matInput`, `mat-checkbox`, `matButton`, `mat-spinner` |
| Dashboard | `mat-card`, `mat-button-toggle-group`, `mat-progress-bar`, `mat-table` |
| Orders | `mat-table` + `MatSort` + `MatPaginator`, CDK `SelectionModel`, `mat-tab-nav-bar`, `mat-progress-bar` |
| Toasts | `MatSnackBar.openFromComponent` with a custom body (`shared/ui/toast.ts`) |
| UI kit | all of the above + `mat-chip-listbox`, `mat-select`, `mat-datepicker`, `mat-radio`, `mat-slide-toggle`, `MatDialog`, FABs |

Material has no skeletons, inline alerts, status pills, avatars, charts or empty states, so those are
small components in `shared/ui` built on Material's color (`--mat-sys-*`) and type tokens. They follow every theme automatically.

## Project layout

```
src/
  styles.scss                M3 theme, 6 accents, app tokens, component overrides
  styles/palettes/<name>/    Tonal palettes generated per accent (see "Add a theme")
  index.html                 Applies the saved theme before Angular boots (no white flash)
  app/
    core/
      icons.ts               SVG icons registered with MatIconRegistry → <mat-icon svgIcon="bell" />
      theme.service.ts       accent + mode (light/dark/system) signals → data-accent / data-mode on <html>
      toast.service.ts       success / info / warning / danger snackbars with optional Undo
      auth.service.ts        Mock sign-in (swap for your API) + auth.guard.ts
      orders.api.ts          Mock paged/sorted/filtered endpoint (swap for HttpClient)
      notifications.service.ts
    layout/                  shell, logo, notifications-panel, theme-controls (+ phone sheet)
    pages/                   login, dashboard, orders, ui-kit, settings, placeholder (empty pages), error
    shared/ui/               skeleton, charts (sparkline, bar chart), stat-card, feedback (alert, status,
                             avatar, empty-state), toast
```

## Themes and dark mode

Six accents (Cobalt, Lagoon, Fern, Ube, Rosewood, Graphite), each in light and dark.
Every palette was generated from a muted seed color, so Material's tonal system keeps glare low.
Material emits each color as `light-dark()`, so dark mode is just `color-scheme: dark` on `<html>`.

**Add a theme**

```bash
ng generate @angular/material:theme-color --primary-color="#7a5c3e" --directory="src/styles/palettes/walnut/" --is-scss
```

Then `@use` it in `styles.scss`, add it to the `$accents` map, and add an entry to `ACCENTS` in `theme.service.ts`
(use the palette's tone 40 and tone 80 as the light/dark swatch colors).

## Responsive behaviour

| Width | Layout |
|---|---|
| < 600px | Bell and theme open as bottom sheets; logo replaces search in the top bar |
| < 768px | Orders become one card per order; paginator hides the page-size select |
| < 1024px | Sidenav slides over content |
| 768px+ | Orders `mat-table` with core columns; date sits under the order number |
| 1280px+ | Adds date, items and Ship columns; dashboard 3-column grid, 4 KPI cards per row |
| 1536px+ | Adds channel column and customer email |

## Loading, empty and error states

- **Loading:** swap content for its skeleton while `loading()` / `resource.isLoading()` is true. On the Orders
  table, skeleton rows render inside `mat-table` and an indeterminate `mat-progress-bar` shows on refresh.
- **Empty:** `<app-empty-state>` — `tone="primary"` (nothing yet), `"neutral"` (no matches), `"danger"` (couldn't load).
- **Error pages:** `/error/404|403|500|503`; unknown URLs show 404.
- Preview Orders states with `#/orders?demo=empty` and `#/orders?demo=error` (remove the `demo` handling in your app).

## Routing note

`app.config.ts` uses `withHashLocation()` so the build runs on any static host. Remove it if your server rewrites to `index.html`.
