export type RobotMood =
  | 'normal'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'angry'
  | 'furious';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ProfanityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type SpeechLanguageMode = 'tr' | 'mixed' | 'en';

export type EvaluationStatus =
  | 'correct'
  | 'incorrect'
  | 'off_topic'
  | 'turkish_assist'
  | 'unverified';

export interface WordErrorHighlight {
  token: string;
  reasonTr: string;
  suggestion?: string;
}

export interface TeacherConfig {
  cefrLevel: CefrLevel;
  profanityLevel: ProfanityLevel;
  adultMode: boolean;
  voiceEnabled: boolean;
  speechLanguage: SpeechLanguageMode;
}

export interface SpeechSegment {
  text: string;
  lang: 'en-US' | 'tr-TR';
}

export interface DialogueTurn {
  id: string;
  speaker: 'robot' | 'user';
  englishText: string;
  turkishExplanation: string;
  correctionTip?: string;
  correctSentenceEn?: string;
  evaluationStatus?: EvaluationStatus;
  highlightedErrors?: WordErrorHighlight[];
  mood: RobotMood;
  timestamp: string;
}

export interface SampleReply {
  id: string;
  label: string;
  englishText: string;
  quality: 'good' | 'sloppy' | 'turkish_assist' | 'off_topic';
}

export interface ScenarioStep {
  questionEn: string;
  questionTr: string;
  expectedKeywords: string[];
  sampleCorrectEn: string;
}

export interface DemoScenario {
  id: string;
  title: string;
  titleTr: string;
  cefrLevel: CefrLevel;
  openerEn: string;
  openerTr: string;
  openerKeywords: string[];
  openerSampleCorrectEn: string;
  steps: ScenarioStep[];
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
