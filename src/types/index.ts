export type UserRole = 'owner' | 'trainer' | 'student' | 'admin';

export type StudentStatus = 'active' | 'inactive';

export type FeeStatus = 'pending' | 'paid' | 'overdue';

export type PaymentAction = 'registered' | 'cancelled' | 'edited';

export type RankingSource = 'attendance' | 'bonus' | 'manual';

export type NotificationType = 'fee_due' | 'fee_overdue' | 'announcement' | 'system';

export interface Academy {
  id: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  logoUrl: string | null;
  plan: 'free' | 'pro' | 'enterprise';
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  /** null só para o admin da plataforma. */
  academyId: string | null;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  birthDate: string | null;
  modalities: string[];
}

export interface Student {
  id: string;
  userId: string;
  academyId: string;
  fullName: string;
  email: string;
  phone: string;
  photoUrl: string | null;
  birthDate: string | null;
  address: string;
  observations: string;
  enrollmentDate: string;
  status: StudentStatus;
  /** Horário em que o aluno treina (opcional). */
  scheduleId: string | null;
  scheduleName: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Horário de treino criado pela academia (ex.: "Seg/Qua/Sex 19h"). */
export interface TrainingSchedule {
  id: string;
  academyId: string;
  name: string;
  studentCount: number;
  createdAt: string;
}

/** Filtro por horário: "all" = todos, "none" = alunos sem horário, ou o id de um horário. */
export type ScheduleFilterValue = 'all' | 'none' | string;

export interface MonthlyFee {
  id: string;
  studentId: string;
  academyId: string;
  amount: number;
  dueDate: string;
  referenceMonth: string;
  status: FeeStatus;
  recurring: boolean;
  paidAt: string | null;
  paidBy: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentHistoryEntry {
  id: string;
  feeId: string;
  action: PaymentAction;
  performedBy: string;
  performedByName: string;
  createdAt: string;
  notes: string;
}

export interface AttendanceLog {
  id: string;
  studentId: string;
  academyId: string;
  checkedInAt: string;
  checkedInBy: string;
  checkedInByName: string;
  notes: string;
}

export interface RankingPoint {
  id: string;
  studentId: string;
  academyId: string;
  points: number;
  month: number;
  year: number;
  source: RankingSource;
  createdAt: string;
}

export interface RankingRow {
  studentId: string;
  studentName: string;
  studentPhotoUrl: string | null;
  scheduleId: string | null;
  points: number;
  position: number;
}

export interface PhysicalProfile {
  id: string;
  studentId: string;
  academyId: string;
  weightKg: number;
  heightCm: number;
  category: string;
  evaluatedAt: string;
  evaluatedBy: string;
  evaluatedByName: string;
}

/** Notas de 1 a 10 dos critérios fixos; null = não avaliado nesta data. */
export type ProgressScoreKey =
  | 'stanceGuard'
  | 'footwork'
  | 'jab'
  | 'crossPunch'
  | 'hook'
  | 'uppercut'
  | 'defense'
  | 'strength'
  | 'speed'
  | 'endurance';

export type ProgressScores = Record<ProgressScoreKey, number | null> & {
  /** Notas dos critérios criados pela academia: { id do critério: nota }. */
  customScores: Record<string, number>;
};

export type CriterionGroup = 'technique' | 'physical' | 'behavior';

export interface AssessmentCriterion {
  id: string;
  academyId: string;
  name: string;
  category: CriterionGroup;
  isActive: boolean;
  createdAt: string;
}

export interface ProgressCheckin extends ProgressScores {
  id: string;
  studentId: string;
  academyId: string;
  checkinDate: string;
  frequency: string;
  developmentFocus: string;
  strengths: string;
  weaknesses: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export interface TechProfile {
  id: string;
  studentId: string;
  academyId: string;
  level: string;
  graduation: string;
  trainingTime: string;
  trainerNotes: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
}

export interface AppNotification {
  id: string;
  academyId: string;
  targetUserId: string | null;
  title: string;
  body: string;
  type: NotificationType;
  sentAt: string;
  readAt: string | null;
}

export interface FinanceSummary {
  totalStudents: number;
  activeStudents: number;
  paidThisMonth: number;
  pendingThisMonth: number;
  overdueCount: number;
  overdueAmount: number;
  revenueThisMonth: number;
}

// ---- Painel de suporte (admin da plataforma) ----

export type AcademyStatus = 'pending' | 'approved' | 'rejected';

export interface AdminAcademySummary {
  id: string;
  name: string;
  slug: string;
  phone: string;
  address: string;
  plan: string;
  isActive: boolean;
  createdAt: string;
  ownerNames: string[];
  ownerEmail: string | null;
  ownerPhone: string | null;
  status: AcademyStatus;
  signupNote: string;
  rejectionReason: string;
  reviewedAt: string | null;
  trainerCount: number;
  studentCount: number;
  activeStudentCount: number;
}

export interface AdminUser {
  id: string;
  academyId: string | null;
  academyName: string | null;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  modalities: string[];
  studentId: string | null;
  studentStatus: StudentStatus | null;
}

export interface AdminAcademyDetail extends AdminAcademySummary {
  owners: AdminUser[];
  trainers: AdminUser[];
  students: AdminUser[];
}
