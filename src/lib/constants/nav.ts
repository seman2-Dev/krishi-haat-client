import type { Role } from '../auth/roles';

export const PUBLIC_NAV = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest Batches' },
  { href: '/ai-assistant', label: 'AI Assistant' },
  { href: '/about', label: 'About' },
] as const;

export interface DashNavItem { href: string; label: string; icon: string; /** false = page arrives in a later roadmap phase; rendered disabled with a "Soon" marker. */ built: boolean }

/** Role-aware dashboard navigation (PROJECT-SPEC section 6). Items stay disabled until their page exists. */
export const DASHBOARD_NAV: Record<Role, DashNavItem[]> = {
  user: [
    { href: '/dashboard/user', label: 'Overview', icon: 'layout', built: true },
    { href: '/dashboard/user/orders', label: 'My Orders', icon: 'bag', built: false },
    { href: '/dashboard/user/payments', label: 'Payment History', icon: 'card', built: false },
    { href: '/dashboard/user/profile', label: 'Profile', icon: 'user', built: false },
  ],
  operator: [
    { href: '/dashboard/operator', label: 'Overview', icon: 'layout', built: true },
    { href: '/dashboard/operator/batches', label: 'My Batches', icon: 'sprout', built: false },
    { href: '/dashboard/operator/batches/new', label: 'Add Batch', icon: 'plus', built: false },
    { href: '/dashboard/operator/profile', label: 'Profile', icon: 'user', built: false },
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: 'layout', built: true },
    { href: '/dashboard/admin/users', label: 'Users', icon: 'users', built: false },
    { href: '/dashboard/admin/batches', label: 'Batches', icon: 'sprout', built: false },
    { href: '/dashboard/admin/payments', label: 'Payments', icon: 'card', built: false },
    { href: '/dashboard/admin/profile', label: 'Profile', icon: 'user', built: false },
  ],
};

export const QUICK_LINKS = [
  { href: '/', label: 'Home' }, { href: '/batches', label: 'Harvest Batches' }, { href: '/ai-assistant', label: 'AI Assistant' },
  { href: '/about', label: 'About' }, { href: '/login', label: 'Login' }, { href: '/register', label: 'Register' },
] as const;

/** Placeholder contact details (assignment gives none). Flagged as placeholders in README; replace before submission. */
export const CONTACT = { email: 'hello@krishihaat.example', phone: '+880 1700-000000', address: 'Dhaka, Bangladesh' } as const;
