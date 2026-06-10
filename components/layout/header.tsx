'use client';

import { Bell } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import styles from './header.module.css';

const getPageTitle = (pathname: string) => {
  if (pathname === '/') return 'Dashboard Overview';
  if (pathname.startsWith('/students')) return 'Student Hub';
  if (pathname.startsWith('/visas')) return 'Visa Status Management';
  return 'GSMS Portal';
};

export default function Header() {
  const pathname = usePathname();
  
  return (
    <header className={styles.header}>
      <div className={styles.title}>
        {getPageTitle(pathname)}
      </div>
      
      <div className={styles.actions}>
        <Bell size={24} color="var(--text-secondary)" />
        <div className={styles.userProfile}>
          <div className={styles.avatar}>A</div>
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}
