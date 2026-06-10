import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // 기존 데이터 초기화 (재실행 시 중복 방지)
  await prisma.visa.deleteMany({});
  await prisma.student.deleteMany({});

  console.log('🌱 초기 목업 데이터 주입을 시작합니다...');

  // 1. 정상 재학생 샘플 구성 (80명)
  const nationalities = ['베트남', '중국', '우즈베키스탄', '몽골'];
  const departments = ['경영학과', '컴퓨터공학과', '글로벌한국학', '호텔관광경영학과'];

  for (let i = 1; i <= 80; i++) {
    const nationality = nationalities[i % nationalities.length];
    const department = departments[i % departments.length];
    const grade = (i % 4) + 1;

    const student = await prisma.student.create({
      data: {
        studentNo: `2026${String(i).padStart(4, '0')}`,
        nameEn: `STUDENT ${String.fromCharCode(65 + (i % 26))}${i}`,
        nationality,
        department,
        grade,
        status: 'ATTENDING', // 재학
        address: `부산광역시 해운대구 우동 ${100 + i}번길`,
        phone: `010-1234-${String(i).padStart(4, '0')}`,
        attendanceRate: parseFloat((90 + Math.random() * 10).toFixed(1)), // 90% ~ 100% 정상 출석
        isAdvised: Math.random() > 0.2, // 80%는 상담 완료
        statusChangedAt: new Date(),
      },
    });

    // 비자 데이터 매핑 (만료일 넉넉하게 설정: 6개월 ~ 1년 남음)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 180 + (i % 180));

    await prisma.visa.create({
      data: {
        studentId: student.id,
        visaType: i % 4 === 0 ? 'D-4-1' : 'D-2-1',
        alienRegistrationNo: `950101-${5000000 + i}`,
        issueDate: new Date('2025-03-01'),
        expiryDate,
      },
    });
  }

  // 2. [차별화 킬러 기능 검증용] 이탈 고위험군 및 행정 사고 발생 데이터 주입 (20명)
  // 시나리오 A: 출석률 저하 및 상담 미이행으로 인한 이탈 위험군 (10명)
  for (let i = 81; i <= 90; i++) {
    const student = await prisma.student.create({
      data: {
        studentNo: `2026${String(i).padStart(4, '0')}`,
        nameEn: `RISK VIET ${i}`,
        nationality: '베트남', // 무단 이탈율이 상대적으로 높은 가상 시나리오 반영
        department: '경영학과',
        grade: 1,
        status: 'ATTENDING',
        address: '부산광역시 사상구 괘법동 고시원',
        phone: `010-9999-${String(i).padStart(4, '0')}`,
        attendanceRate: parseFloat((65 + Math.random() * 10).toFixed(1)), // 출석률 65% ~ 75% (위험 수준)
        isAdvised: false, // 지도교수 상담 미이행
        statusChangedAt: new Date(),
      },
    });

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 25); // 비자 만료도 25일밖에 안 남음 (D-30 경고 작동)

    await prisma.visa.create({
      data: {
        studentId: student.id,
        visaType: 'D-4-1',
        alienRegistrationNo: `030101-${6000000 + i}`,
        issueDate: new Date('2025-09-01'),
        expiryDate,
      },
    });
  }

  // 시나리오 B: 학적 변동(휴학/제적) 발생 후 출입국 신고 기한(15일)이 임박한 유학생 (10명)
  for (let i = 91; i <= 100; i++) {
    const statusChangedAt = new Date();
    statusChangedAt.setDate(statusChangedAt.getDate() - 11); // 11일 전에 휴학/제적 발생 (15일 규정까지 4일 남음)

    const student = await prisma.student.create({
      data: {
        studentNo: `2025${String(i).padStart(4, '0')}`,
        nameEn: `CHANGWON CHINA ${i}`,
        nationality: '중국',
        department: '컴퓨터공학과',
        grade: 3,
        status: i % 2 === 0 ? 'LEAVE' : 'EXPELLED', // 휴학 또는 제적
        address: '중국 북경시 (출국 준비 중 또는 소재 불명)',
        phone: null,
        attendanceRate: 0.0,
        isAdvised: true,
        statusChangedAt, // 11일 전 날짜 주입 -> 대시보드에 "신고 임박 D-4" 노출 유도
      },
    });

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 90);

    await prisma.visa.create({
      data: {
        studentId: student.id,
        visaType: 'D-2-1',
        alienRegistrationNo: `010101-${5000000 + i}`,
        issueDate: new Date('2024-03-01'),
        expiryDate,
      },
    });
  }

  console.log('✅ 100명의 유학생 목업 데이터가 성공적으로 주입되었습니다.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
