import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm tracking-wide transition-colors hover:text-gold ${isActive ? 'text-gold' : 'text-ink/80'}`;

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="font-serif text-2xl tracking-wide">
          Haider <span className="text-gold">and co.</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Collection
          </NavLink>
          <NavLink to="/wishlist" className={navLinkClass}>
            Wishlist
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Orders
          </NavLink>
        </nav>

        <div className="flex items-center gap-5">
          <Link to="/cart" className="relative text-sm">
            <span aria-hidden>🛍️</span>
            {itemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] text-white">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-4 md:flex">
              <Link to="/account" className="text-sm text-ink/80 hover:text-gold">
                {user?.firstName}
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-sm text-ink/50 hover:text-ink"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden text-sm text-ink/80 hover:text-gold md:block">
              Sign in
            </Link>
          )}

          <button className="text-xl md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Menu">
            ☰
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-4 border-t border-ink/10 px-4 py-4 md:hidden">
          <NavLink to="/" className={navLinkClass} end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Collection
          </NavLink>
          <NavLink to="/wishlist" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Wishlist
          </NavLink>
          <NavLink to="/orders" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Orders
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink to="/account" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                Account
              </NavLink>
              <button
                className="text-left text-sm text-ink/50"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                  navigate('/');
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Sign in
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
