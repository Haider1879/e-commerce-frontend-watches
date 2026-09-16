import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/context/AdminAuthContext';

const groups: { label: string; items: { to: string; label: string; end?: boolean; superOnly?: boolean }[] }[] = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', end: true }],
  },
  {
    label: 'Catalog',
    items: [
      { to: '/admin/brands', label: 'Brands' },
      { to: '/admin/collections', label: 'Collections' },
      { to: '/admin/products', label: 'Products' },
      { to: '/admin/variants', label: 'Variants' },
      { to: '/admin/inventory', label: 'Inventory' },
      { to: '/admin/low-stock', label: 'Low stock' },
    ],
  },
  {
    label: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders' },
      { to: '/admin/returns', label: 'Returns' },
      { to: '/admin/coupons', label: 'Coupons' },
      { to: '/admin/delivery-fee', label: 'Delivery fee' },
    ],
  },
  {
    label: 'Customers',
    items: [
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/login-attempts', label: 'Login attempts', superOnly: true },
    ],
  },
  {
    label: 'Marketing',
    items: [{ to: '/admin/pixels', label: 'Tracking pixels' }],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/site-settings', label: 'Site settings' },
      { to: '/admin/policies', label: 'Policies' },
      { to: '/admin/cron', label: 'Cron jobs' },
      { to: '/admin/notifications', label: 'Notifications' },
      { to: '/admin/activity-log', label: 'Activity & trash' },
      { to: '/admin/login-activity', label: 'Login activity' },
      { to: '/admin/backup', label: 'Backup & restore', superOnly: true },
      { to: '/admin/account', label: 'My account' },
    ],
  },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-sm px-3 py-2 text-sm transition-colors ${
    isActive ? 'bg-white text-ink font-medium' : 'text-white/60 hover:bg-white/10 hover:text-white'
  }`;

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <aside className="flex w-64 shrink-0 flex-col bg-ink px-3 py-6">
        <div className="mb-8 px-3">
          <p className="font-serif text-lg text-white">
            Haider <span className="text-gold">and co.</span>
          </p>
          <p className="text-xs text-white/40">Admin console</p>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items
                  .filter((item) => !item.superOnly || admin?.role === 'super_admin')
                  .map((item) => (
                    <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                      {item.label}
                    </NavLink>
                  ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-6 border-t border-white/10 pt-4 px-3">
          <p className="text-xs text-white/50">{admin?.name}</p>
          <p className="text-xs text-white/30">{admin?.role}</p>
          <button
            className="mt-2 text-xs text-white/50 hover:text-white"
            onClick={async () => {
              await logout();
              navigate('/admin/login');
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-hidden p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
