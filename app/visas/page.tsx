import { prisma } from '@/lib/prisma';
import styles from './page.module.css';
import Link from 'next/link';
import { MagnifyingGlass, ArrowCounterClockwise, ShieldWarning, ShieldCheck } from '@phosphor-icons/react/dist/ssr';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: {
    search?: string;
    visaType?: string;
    expiryStatus?: string;
  };
}

export default async function VisaStatusPage({ searchParams }: PageProps) {
  const { search, visaType, expiryStatus } = searchParams;

  // 모든 비자 및 매핑된 학생 데이터 조회
  const allVisas = await prisma.visa.findMany({
    include: {
      student: true,
    },
  });

  const now = new Date();

  // 비자 데이터 가공 (남은 일수 계산)
  const processedVisas = allVisas.map(visa => {
    const diffTime = visa.expiryDate.getTime() - now.getTime();
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let status: 'CRITICAL' | 'WARNING' | 'SAFE' = 'SAFE';
    if (daysLeft <= 30) {
      status = 'CRITICAL';
    } else if (daysLeft <= 90) {
      status = 'WARNING';
    }

    return {
      ...visa,
      daysLeft,
      status,
    };
  });

  // 필터링 적용
  const filteredVisas = processedVisas.filter(visa => {
    // 1. 검색어 필터
    if (search) {
      const searchLower = search.toLowerCase();
      const matchNo = visa.student.studentNo.toLowerCase().includes(searchLower);
      const matchName = visa.student.nameEn.toLowerCase().includes(searchLower);
      if (!matchNo && !matchName) return false;
    }

    // 2. 비자 타입 필터
    if (visaType && visaType !== 'ALL') {
      if (visa.visaType !== visaType) return false;
    }

    // 3. 만료 긴급도 필터
    if (expiryStatus && expiryStatus !== 'ALL') {
      if (visa.status !== expiryStatus) return false;
    }

    return true;
  });

  // 대시보드 통계 집계
  const totalCount = processedVisas.length;
  const criticalCount = processedVisas.filter(v => v.daysLeft <= 30).length;
  const warningCount = processedVisas.filter(v => v.daysLeft > 30 && v.daysLeft <= 90).length;
  const safeCount = processedVisas.filter(v => v.daysLeft > 90).length;

  return (
    <div className={styles.container}>
      {/* 통계 요약 및 긴급 경고 */}
      <div className={styles.statsBar}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>전체 비자 관리 건수</span>
          <span className={styles.statValue}>{totalCount}건</span>
        </div>
        <div className={`${styles.statCard} ${styles.statCardDanger}`}>
          <span className={styles.statLabel}>만료 임박 (30일 이내)</span>
          <span className={styles.statValue} style={{ color: 'var(--status-danger)' }}>{criticalCount}건</span>
        </div>
        <div className={`${styles.statCard} ${styles.statCardWarning}`}>
          <span className={styles.statLabel}>만료 경고 (90일 이내)</span>
          <span className={styles.statValue} style={{ color: 'var(--status-warning)' }}>{warningCount}건</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>여유 (90일 초과)</span>
          <span className={styles.statValue} style={{ color: 'var(--status-safe)' }}>{safeCount}건</span>
        </div>
      </div>

      {/* 필터 폼 */}
      <div className={styles.filterPanel}>
        <form method="GET" action="/visas" className={styles.filterForm}>
          <div className={styles.formGroup}>
            <label htmlFor="search">학생 검색</label>
            <input
              type="text"
              id="search"
              name="search"
              defaultValue={search || ''}
              placeholder="학번 또는 영문성명 입력..."
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="visaType">비자 유형 (체류 자격)</label>
            <select
              id="visaType"
              name="visaType"
              defaultValue={visaType || 'ALL'}
              className={styles.select}
            >
              <option value="ALL">전체 비자</option>
              <option value="D-2-1">D-2-1 (학사유학)</option>
              <option value="D-4-1">D-4-1 (어학연수)</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="expiryStatus">만료 상태 필터</label>
            <select
              id="expiryStatus"
              name="expiryStatus"
              defaultValue={expiryStatus || 'ALL'}
              className={styles.select}
            >
              <option value="ALL">전체 상태</option>
              <option value="CRITICAL">만료 임박 (30일 이내)</option>
              <option value="WARNING">만료 경고 (90일 이내)</option>
              <option value="SAFE">정상 (90일 초과)</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className={styles.resetButton} style={{ backgroundColor: 'var(--point-color)', color: '#000', borderColor: 'var(--point-color)' }}>
              <MagnifyingGlass size={18} weight="bold" />
              조회
            </button>
            <Link href="/visas" className={styles.resetButton}>
              <ArrowCounterClockwise size={18} />
              초기화
            </Link>
          </div>
        </form>
      </div>

      {/* 비자 테이블 */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>학번</th>
              <th>영문 성명</th>
              <th>국적</th>
              <th>비자 종류</th>
              <th>외국인등록번호</th>
              <th>발급일</th>
              <th>만료일</th>
              <th>상태 / 잔여일수</th>
            </tr>
          </thead>
          <tbody>
            {filteredVisas.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  조건에 일치하는 비자 정보가 없습니다.
                </td>
              </tr>
            ) : (
              filteredVisas.map((visa) => {
                const expiryDateStr = visa.expiryDate.toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                });
                const issueDateStr = visa.issueDate.toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                });

                return (
                  <tr key={visa.id}>
                    <td style={{ fontWeight: 600 }}>{visa.student.studentNo}</td>
                    <td>{visa.student.nameEn}</td>
                    <td>{visa.student.nationality}</td>
                    <td>
                      <span className={`${styles.badge} ${styles.badgeInfo}`}>
                        {visa.visaType}
                      </span>
                    </td>
                    <td>{visa.alienRegistrationNo}</td>
                    <td>{issueDateStr}</td>
                    <td>{expiryDateStr}</td>
                    <td>
                      <span className={`${styles.badge} ${
                        visa.status === 'CRITICAL' ? styles.badgeDanger :
                        visa.status === 'WARNING' ? styles.badgeWarning : styles.badgeSafe
                      }`}>
                        {visa.status === 'CRITICAL' ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ShieldWarning size={14} weight="fill" />
                            만료 임박 (D-{visa.daysLeft}일)
                          </span>
                        ) : visa.status === 'WARNING' ? (
                          <span>만료 경고 (D-{visa.daysLeft}일)</span>
                        ) : (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ShieldCheck size={14} weight="fill" />
                            안전 (D-{visa.daysLeft}일)
                          </span>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
