import { IconName } from '../../core/icons';

export interface EmptyPageData {
  path: string;
  title: string;
  icon: IconName;
  emptyTitle: string;
  message: string;
  cta: string;
  secondary?: string;
}

/** Copy for each empty section. Replace a route with a real page when you build it. */
export const EMPTY_PAGES: EmptyPageData[] = [
  {
    path: 'products', title: 'Products', icon: 'box',
    emptyTitle: 'No products yet',
    message: 'Add your first product with a photo, price and stock count. It goes live on your store right away.',
    cta: 'Add product', secondary: 'Import from CSV',
  },
  {
    path: 'customers', title: 'Customers', icon: 'users',
    emptyTitle: 'No customers yet',
    message: 'People appear here after their first order or when they create an account on your store.',
    cta: 'Add customer', secondary: 'Import contacts',
  },
  {
    path: 'reports', title: 'Reports', icon: 'chart',
    emptyTitle: 'Not enough data for reports',
    message: 'Reports start after 7 days of sales. Come back on Dec 9 for your first weekly summary.',
    cta: 'See dashboard',
  },

];
