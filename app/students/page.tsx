import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import styles from './page.module.css';
import Link from 'next/link';
import { MagnifyingGlass, ArrowCounterClockwise } from '@phosphor-icons/react/dist/ssr';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: {
    search?: string;
    nationality?: string;
    department?: string;
    status?: string;
  };
}

export default async function StudentHub({ searchParams }: PageProps) {
  const { search, nationality, department, status } = searchParams;

  // Prisma Where 조건 동적 생성
  const where: Prisma.StudentWhereInput = {};

  if (search) {
    where.OR = [
      { studentNo: { contains: search } },
      { nameEn: { contains: search } }
    ];
  }

  if (nationality && nationality !== 'ALL') {
    where.nationality = nationality;
  }

  if (department && department !== 'ALL') {
    where.department = department;
  }

  if (status && status !== 'ALL') {
    where.status = status;
  }

  // 데이터 조회
  const students = await prisma.student.findMany({
    where,
    orderBy: { studentNo: 'asc' },
  });

  // 상태별 집계 요약
  const totalCount = students.length;
  const attendingCount = students.filter(s => s.status === 'ATTENDING').length;
  const leaveCount = students.filter(s => s.status === 'LEAVE').length;
  const expelledCount = students.filter(s => s.status === 'EXPELLED').length;

  return (
    <div className={styles.container}>
      {/* 통계 요약 바 */}
      <div className={styles.statsBar}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>조회된 학생 수</span>
          <span className={styles.statValue}>{totalCount}명</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>재학</span>
          <span className={styles.statValue} style={{ color: 'var(--status-safe)' }}>{attendingCount}명</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>휴학</span>
          <span className={styles.statValue} style={{ color: 'var(--status-warning)' }}>{leaveCount}명</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>제적/미등록</span>
          <span className={styles.statValue} style={{ color: 'var(--status-danger)' }}>{expelledCount}명</span>
        </div>
      </div>

      {/* 필터 및 검색 컨트롤 */}
      <div className={styles.filterPanel}>
        <form method="GET" action="/students" className={styles.filterForm}>
          <div className={styles.formGroup}>
            <label htmlFor="search">학번 및 성명 검색</label>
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
            <label htmlFor="nationality">국적 필터</label>
            <select
              id="nationality"
              name="nationality"
              defaultValue={nationality || 'ALL'}
              className={styles.select}
            >
              <option value="ALL">전체 국적</option>
              <option value="베트남">베트남</option>
              <option value="중국">중국</option>
              <option value="우즈베키스탄">우즈베키스탄</option>
              <option value="몽골">몽골</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="department">학과 필터</label>
            <select
              id="department"
              name="department"
              defaultValue={department || 'ALL'}
              className={styles.select}
            >
              <option value="ALL">전체 학과</option>
              <option value="경영학과">경영학과</option>
              <option value="컴퓨터공학과">컴퓨터공학과</option>
              <option value="글로벌한국학">글로벌한국학</option>
              <option value="호텔관광경영학과">호텔관광경영학과</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="status">학적 필터</label>
            <select
              id="status"
              name="status"
              defaultValue={status || 'ALL'}
              className={styles.select}
            >
              <option value="ALL">전체 상태</option>
              <option value="ATTENDING">재학</option>
              <option value="LEAVE">휴학</option>
              <option value="EXPELLED">제적/미등록</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className={styles.resetButton} style={{ backgroundColor: 'var(--point-color)', color: '#000', borderColor: 'var(--point-color)' }}>
              <MagnifyingGlass size={18} weight="bold" />
              조회
            </button>
            <Link href="/students" className={styles.resetButton}>
              <ArrowCounterClockwise size={18} />
              초기화
            </Link>
          </div>
        </form>
      </div>

      {/* 데이터 테이블 */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>학번</th>
              <th>영문 성명</th>
              <th>국적</th>
              <th>학과</th>
              <th>학년</th>
              <th>출석률</th>
              <th>지도교수 상담</th>
              <th>학적 상태</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                  조건에 일치하는 학생 정보가 없습니다.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id}>
                  <td style={{ fontWeight: 600 }}>{student.studentNo}</td>
                  <td>{student.nameEn}</td>
                  <td>{student.nationality}</td>
                  <td>{student.department}</td>
                  <td>{student.grade}학년</td>
                  <td style={{ 
                    color: student.attendanceRate < 80 ? 'var(--status-danger)' : 'var(--text-primary)',
                    fontWeight: student.attendanceRate < 80 ? 600 : 400
                  }}>
                    {student.attendanceRate}%
                  </td>
                  <td>
                    <span className={`${styles.badge} ${student.isAdvised ? styles.badgeSafe : styles.badgeDanger}`}>
                      {student.isAdvised ? '완료' : '미이행'}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${
                      student.status === 'ATTENDING' ? styles.badgeAttending :
                      student.status === 'LEAVE' ? styles.badgeLeave : styles.badgeExpelled
                    }`}>
                      {student.status === 'ATTENDING' ? '재학' :
                       student.status === 'LEAVE' ? '휴학' : '제적'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
