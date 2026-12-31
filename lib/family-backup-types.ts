/**
 * Shared backup JSON shape for export, import, and sync API.
 * Must not import React Native, Zustand, or other client-only modules — Vercel
 * serverless handlers import this file.
 */

export const BACKUP_VERSION = 2;

export const SUPPORTED_BACKUP_VERSIONS = [1, BACKUP_VERSION] as const;

export function isSupportedBackupVersion(version: number): boolean {
  return (SUPPORTED_BACKUP_VERSIONS as readonly number[]).includes(version);
}

export type FamilyBackupAgeBand = 'little' | 'older' | 'teen';

export interface FamilyBackupChildProfile {
  name?: string;
  ageBand: FamilyBackupAgeBand;
}

export interface FamilyBackupReminderTime {
  hour: number;
  minute: number;
}

export type FamilyBackupCatchUpChoice = 'continue' | 'today-only';

export type FamilyBackupThemePreference = 'system' | 'light' | 'dark';

export type FamilyBackupSpeechRate = 'slow' | 'normal' | 'fast';

export type FamilyBackupLanguage = 'device' | 'en' | 'es';

export interface FamilyBackupVacationMode {
  active: boolean;
  startDate?: string;
  endDate?: string;
}

export interface FamilyBackupSettings {
  familyName?: string;
  planStartDate?: string | null;
  reminder?: FamilyBackupReminderTime | null;
  morningReminder?: FamilyBackupReminderTime | null;
  dinnerReminder?: FamilyBackupReminderTime | null;
  bedtimeReminder?: FamilyBackupReminderTime | null;
  children?: FamilyBackupChildProfile[];
  seasonalOverlaysEnabled?: boolean;
  catchUpChoice?: FamilyBackupCatchUpChoice | null;
  themePreference?: FamilyBackupThemePreference;
  textScaleIndex?: number;
  speechRate?: FamilyBackupSpeechRate;
  vacationMode?: FamilyBackupVacationMode;
  sundayNotes?: Record<string, string>;
  dismissedDisciplingTips?: string[];
  language?: FamilyBackupLanguage;
  onboarded?: boolean;
}

export interface FamilyBackupJournalEntry {
  day: number;
  note: string;
  dateISO: string;
  voiceUri?: string;
  voiceDurationMs?: number;
}

export interface FamilyBackupFavoriteVerse {
  id: string;
  reference: string;
  text: string;
  topic?: string;
  kind?: 'verse' | 'prayer';
  day?: number;
  savedAt: string;
}

export interface FamilyBackupPrayerRequest {
  id: string;
  title: string;
  note: string;
  createdAt: string;
  answeredAt: string | null;
  answeredNote: string;
}

export interface FamilyBackupKidQuestion {
  id: string;
  day: number;
  question: string;
  dateISO: string;
}

export interface FamilyBackupProgress {
  completedDays: Record<number, string>;
  devotionalDays: Record<number, string>;
  prayerDays: Record<number, string>;
  practicedWeeks: Record<number, string>;
  slotCompletions: {
    morning: Record<number, string>;
    dinner: Record<number, string>;
    bedtime: Record<number, string>;
  };
  familyChallengesDone: Record<number, boolean>;
  familyChallengeNotes?: Record<number, { note?: string; photoUri?: string }>;
  prayerParticipation?: Record<number, { taps: number; childIds?: string[] }>;
  celebratedBookMilestones?: Record<string, string>;
  celebratedMilestones?: Record<number, string>;
}

export interface FamilyBackup {
  version: number;
  exportedAt: string;
  settings: Partial<FamilyBackupSettings>;
  progress: FamilyBackupProgress;
  journal: Record<number, FamilyBackupJournalEntry>;
  kidQuestions?: FamilyBackupKidQuestion[];
  favorites: FamilyBackupFavoriteVerse[];
  prayerList: FamilyBackupPrayerRequest[];
}