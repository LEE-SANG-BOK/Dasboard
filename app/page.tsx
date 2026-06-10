import { prisma } from '@/lib/prisma';
import styles from './page.module.css';
import { WarningCircle, ShieldWarning } from '@phosphor-icons/react/dist/ssr';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const allStudents = await prisma.student.findMany();
  
  const total = allStudents.length;
  const attending = allStudents.filter(s => s.status === 'ATTENDING').length;
  const leave = allStudents.filter(s => s.status === 'LEAVE').length;
  const expelled = allStudents.filter(s => s.status === 'EXPELLED').length;

  // 이탈 위험군: 출석률 80% 미만 및 상담 미이행 (위험 스코어 가상 로직)
  const highRiskStudents = allStudents.filter(s => s.attendanceRate < 80 && !s.isAdvised);

  // 법정 기한 컴플라이언스 락: 학적변동(휴학,제적) 후 10일 경과 (15일 이내 신고)
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
  
  const complianceAlerts = allStudents.filter(s => 
    (s.status === 'LEAVE' || s.status === 'EXPELLED') && 
    s.statusChangedAt <= tenDaysAgo
  );

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Total Students</span>
          <span className={styles.cardValue}>{total}</span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Attending</span>
          <span className={styles.cardValue}>{attending}</span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>On Leave</span>
          <span className={styles.cardValue}>{leave}</span>
        </div>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Expelled/Unregistered</span>
          <span className={styles.cardValue}>{expelled}</span>
        </div>
      </div>

      {highRiskStudents.length > 0 && (
        <div>
          <h2 className={styles.sectionTitle}>
            <WarningCircle size={28} color="var(--status-danger)" weight="fill" />
            Early Warning Board
          </h2>
          <div className={styles.tableContainer} style={{ borderColor: 'rgba(248, 113, 113, 0.3)' }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student No</th>
                  <th>Name</th>
                  <th>Nationality</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {highRiskStudents.map(student => (
                  <tr key={student.id}>
                    <td>{student.studentNo}</td>
                    <td>{student.nameEn}</td>
                    <td>{student.nationality}</td>
                    <td style={{ color: 'var(--status-danger)', fontWeight: 600 }}>{student.attendanceRate}%</td>
                    <td>
                      <span className={`${styles.badge} ${styles.badgeDanger}`}>
                        High Risk
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {complianceAlerts.length > 0 && (
        <div>
          <h2 className={styles.sectionTitle}>
            <ShieldWarning size={28} color="var(--status-warning)" weight="fill" />
            Compliance Guard (Immigration Report)
          </h2>
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student No</th>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Action Required</th>
                </tr>
              </thead>
              <tbody>
                {complianceAlerts.map(student => {
                  const daysPassed = Math.floor((new Date().getTime() - student.statusChangedAt.getTime()) / (1000 * 3600 * 24));
                  const daysLeft = 15 - daysPassed;
                  return (
                    <tr key={student.id}>
                      <td>{student.studentNo}</td>
                      <td>{student.nameEn}</td>
                      <td>{student.status}</td>
                      <td>
                        <span className={`${styles.badge} ${daysLeft <= 5 ? styles.badgeDanger : styles.badgeWarning}`}>
                          D-{daysLeft}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
