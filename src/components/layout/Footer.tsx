import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-white/70">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <p className="font-serif text-xl text-white">
            Haider <span className="text-gold">and co.</span>
          </p>
          <p className="mt-3 text-sm">Fine timepieces, considered craft.</p>
        </div>
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-white/40">Shop</p>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/products" className="hover:text-white">
              All watches
            </Link>
            <Link to="/wishlist" className="hover:text-white">
              Wishlist
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-white/40">Account</p>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/orders" className="hover:text-white">
              Order history
            </Link>
            <Link to="/account" className="hover:text-white">
              My account
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-white/40">Support</p>
          <div className="flex flex-col gap-2 text-sm text-white/60">
            <span>Shipping, returns and FAQs are shared at checkout and in your order confirmation.</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Haider and co. All rights reserved.
      </div>
    </footer>
  );
}
