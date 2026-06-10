'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SquaresFour, Users, IdentificationCard, ShieldCheck } from '@phosphor-icons/react';
import styles from './sidebar.module.css';

const NAV_ITEMS = [
  { href: '/', label: '대시보드 개요', icon: SquaresFour },
  { href: '/students', label: '학생 관리 대장', icon: Users },
  { href: '/visas', label: '비자/체류 자격 관리', icon: IdentificationCard },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <ShieldCheck size={28} weight="fill" color="var(--point-color)" />
        <span>GSMS</span>
      </div>
      <nav className={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link 
              key={item.href} 
              href={item.href} 
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <Icon size={20} weight={isActive ? "fill" : "regular"} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className={styles.footer}>
        <p>글로벌 유학생 관리 포털</p>
        <p style={{ opacity: 0.5, marginTop: '4px' }}>v0.1.0-demo</p>
      </div>
    </aside>
  );
}
