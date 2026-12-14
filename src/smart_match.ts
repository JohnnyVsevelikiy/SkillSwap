export interface UserProfile {
  id: number;
  username: string;
  teachSkillIds: number[];
  learnSkillIds: number[];
  timeBalance: number;
}

export interface BarterMatch {
  partnerId: number;
  partnerUsername: string;
  theyTeachMeSkillIds: number[];
  theyWantFromMeSkillIds: number[];
  synergyScore: number;
}

/**
 * Алгоритм взаимного подбора (Smart Match / Бартер).
 * Находит пользователей, которые:
 * 1) Могут научить тому, что хочет изучить текущий пользователь (theyTeachMe)
 * 2) Хотят научиться тому, чему может обучить текущий пользователь (theyWantFromMe)
 */
export function findSmartMatches(
  currentUser: UserProfile,
  allUsers: UserProfile[]
): BarterMatch[] {
  const matches: BarterMatch[] = [];

  for (const partner of allUsers) {
    if (partner.id === currentUser.id) continue;

    const theyTeachMe = partner.teachSkillIds.filter((id) =>
      currentUser.learnSkillIds.includes(id)
    );

    const theyWantFromMe = partner.learnSkillIds.filter((id) =>
      currentUser.teachSkillIds.includes(id)
    );

    // Только при взаимном пересечении в обе стороны
    if (theyTeachMe.length > 0 && theyWantFromMe.length > 0) {
      matches.push({
        partnerId: partner.id,
        partnerUsername: partner.username,
        theyTeachMeSkillIds: theyTeachMe,
        theyWantFromMeSkillIds: theyWantFromMe,
        synergyScore: theyTeachMe.length + theyWantFromMe.length,
      });
    }
  }

  // Сортировка по максимальной синергии
  return matches.sort((a, b) => b.synergyScore - a.synergyScore);
}

/**
 * Транзакционный перевод времени (Time Banking):
 * Списывает 1 час у студента и начисляет 1 час преподавателю.
 */
export function transferTimeHour(
  studentBalance: number,
  teacherBalance: number
): { success: boolean; newStudentBalance: number; newTeacherBalance: number; error?: string } {
  if (studentBalance < 1) {
    return {
      success: false,
      newStudentBalance: studentBalance,
      newTeacherBalance: teacherBalance,
      error: 'Недостаточно часов на балансе студента (требуется минимум 1 час).',
    };
  }

  return {
    success: true,
    newStudentBalance: studentBalance - 1,
    newTeacherBalance: teacherBalance + 1,
  };
}
