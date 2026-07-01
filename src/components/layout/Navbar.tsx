'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, TrendingUp, Search } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className={styles.navbar} id="main-navbar">
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          <div className={styles.logo}>
            <BarChart3 size={22} />
          </div>
          <span className={styles.brandName}>Politi<span className={styles.brandAccent}>Track</span></span>
        </Link>

        <div className={styles.links}>
          <Link
            href="/"
            className={`${styles.navLink} ${pathname === '/' ? styles.active : ''}`}
          >
            <TrendingUp size={16} />
            Dashboard
          </Link>
        </div>

        <div className={styles.actions}>
          <div className={styles.searchBox}>
            <Search size={14} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search advertisers..."
              className={styles.searchInput}
              id="global-search"
            />
          </div>

        </div>
      </div>
    </nav>
  );
}
