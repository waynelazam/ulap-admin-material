import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { NotificationsService } from '../core/notifications.service';
import { ToastService } from '../core/toast.service';
import { Avatar } from '../shared/ui';
import { Logo } from './logo';
import { NotificationsPanel } from './notifications-panel';
import { ThemeControls, ThemeSheet } from './theme-controls';

interface NavItem { label: string; icon: string; path: string; count?: number }

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule, MatBadgeModule,
    MatMenuModule, MatDividerModule, MatTooltipModule,
    Avatar, Logo, NotificationsPanel, ThemeControls,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly feed = inject(NotificationsService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly sheet = inject(MatBottomSheet);
  private readonly sidenav = viewChild.required(MatSidenav);

  /** Below 1024px: drawer slides over content. Below 600px: menus open as bottom sheets. */
  protected readonly compact = toSignal(
    inject(BreakpointObserver).observe('(max-width: 1023.98px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );
  protected readonly phone = toSignal(
    inject(BreakpointObserver).observe('(max-width: 599.98px)').pipe(map((r) => r.matches)),
    { initialValue: false },
  );

  protected readonly main: NavItem[] = [
    { label: 'Dashboard', icon: 'home', path: '/dashboard' },
    { label: 'Orders', icon: 'bag', path: '/orders', count: 6 },
    { label: 'Products', icon: 'box', path: '/products' },
    { label: 'Customers', icon: 'users', path: '/customers' },
    { label: 'Reports', icon: 'chart', path: '/reports' },
  ];
  protected readonly system: NavItem[] = [
    { label: 'UI kit', icon: 'layers', path: '/ui-kit' },
    { label: 'Settings', icon: 'settings', path: '/settings' },
  ];

  constructor() {
    // Close the drawer after navigating on small screens
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      if (this.compact()) this.sidenav().close();
    });
  }

  /** Phones get a bottom sheet; larger screens use the mat-menu attached to the button. */
  openNotificationsSheet() {
    if (this.phone()) this.sheet.open(NotificationsPanel, { panelClass: 'app-sheet', ariaLabel: 'Notifications' });
  }
  openThemeSheet() {
    if (this.phone()) this.sheet.open(ThemeSheet, { panelClass: 'app-sheet', ariaLabel: 'Theme' });
  }

  signOut() {
    this.auth.signOut();
    this.router.navigateByUrl('/login');
    this.toast.info('Signed out', { message: 'See you next time.' });
  }
}
