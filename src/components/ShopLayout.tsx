import { useEffect, useRef } from 'react';
import { BookOpen, ShoppingBag } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useShop } from '../app/shop';

export function ShopLayout() {
  const { cart } = useShop();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return <>
    <a className="skip-link" href="#main">К содержанию</a>
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" to="/" aria-label="Полка — в каталог">
          <span className="brand-icon"><BookOpen size={22} strokeWidth={2.2} aria-hidden="true" /></span>
          ПОЛКА<span className="brand-dot">.</span>
        </Link>
        <nav className="main-nav" aria-label="Основная навигация">
          <NavLink end to="/" className="catalog-nav">Каталог</NavLink>
          <NavLink to="/orders">Заказы</NavLink>
          <NavLink to="/cart" className="cart-nav">
            <ShoppingBag size={18} aria-hidden="true" /> Корзина <span className="cart-count">{cart.totals.quantity}</span>
          </NavLink>
        </nav>
      </div>
    </header>
    <main id="main" ref={main} tabIndex={-1}><Outlet /></main>
    <footer className="site-footer"><div className="wrap footer-inner"><b>ПОЛКА.</b><Link to="/">Каталог книг</Link></div></footer>
  </>;
}
