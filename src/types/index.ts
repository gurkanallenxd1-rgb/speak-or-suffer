export type RobotMood =
  | 'normal'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'angry'
  | 'furious';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ProfanityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface TeacherConfig {
  cefrLevel: CefrLevel;
  profanityLevel: ProfanityLevel;
  adultMode: boolean;
  voiceEnabled: boolean;
}

export interface DialogueTurn {
  id: string;
  speaker: 'robot' | 'user';
  englishText: string;
  turkishExplanation: string;
  correctionTip?: string;
  mood: RobotMood;
  timestamp: string;
}

export interface SampleReply {
  id: string;
  label: string;
  englishText: string;
  quality: 'good' | 'sloppy' | 'terrible';
}

export interface DemoScenario {
  id: string;
  title: string;
  titleTr: string;
  cefrLevel: CefrLevel;
  openerEn: string;
  openerTr: string;
  sampleReplies: SampleReply[];
}

export type SubscriptionTier = 'free' | 'pro' | 'unhinged';

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  priceMonthlyUsd: number;
  features: string[];
  comingSoon: boolean;
}
