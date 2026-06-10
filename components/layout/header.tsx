'use client';

import { Bell } from '@phosphor-icons/react';
import { usePathname } from 'next/navigation';
import styles from './header.module.css';

const getPageTitle = (pathname: string) => {
  if (pathname === '/') return '대시보드 개요';
  if (pathname.startsWith('/students')) return '학생 관리 대장';
  if (pathname.startsWith('/visas')) return '비자/체류 자격 관리';
  return '유학생 관리 시스템';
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
          <div className={styles.avatar}>관</div>
          <span>관리자 계정</span>
        </div>
      </div>
    </header>
  );
}
