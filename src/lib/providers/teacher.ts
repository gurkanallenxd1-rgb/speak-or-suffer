import { CefrLevel, ProfanityLevel, RobotMood, TeacherConfig } from '@/types';

export interface TeacherEvaluationInput {
  userText: string;
  config: TeacherConfig;
  scenarioId?: string;
}

export interface TeacherEvaluationOutput {
  englishReply: string;
  turkishExplanation: string;
  correctionTip: string;
  mood: RobotMood;
  effectiveProfanityLevel: ProfanityLevel;
}

export interface TeacherEngine {
  readonly id: string;
  getEffectiveProfanity(requested: ProfanityLevel, adultMode: boolean): ProfanityLevel;
  evaluateTurn(input: TeacherEvaluationInput): Promise<TeacherEvaluationOutput>;
}

const SLOPPY_PATTERNS = [
  /\bi no\b/i,
  /\bno speak\b/i,
  /\bgive me\b.*\bplease\b/i,
  /\byesterday\b.*\bwork\b(?!ed)/i,
  /\bgood at computer\b/i,
  /\bbro\b/i,
  /\bwhatever\b/i,
  /\bbig cold\b/i,
];

const TURKISH_WORD_HINT = /[çğıöşüÇĞİÖŞÜ]|\b(merhaba|kahve|istiyorum|bir tane|bilmiyorum)\b/i;

function pickSpice(level: ProfanityLevel): {
  praise: string;
  annoyed: string;
  furious: string;
} {
  switch (level) {
    case 0:
      return {
        praise: 'Acceptable. You actually used your brain this time.',
        annoyed: 'That grammar is painful to process. Fix it immediately.',
        furious: 'Unacceptable! Even a broken toaster speaks better English than that.',
      };
    case 1:
      return {
        praise: 'Not bad, human. Maybe there is hope for your circuits after all.',
        annoyed: 'Seriously? Did you just glue random words together?',
        furious: 'My cooling fan is overheating from how tragic that sentence was.',
      };
    case 2:
      return {
        praise: 'Damn, that actually sounded decent. Keep it up.',
        annoyed: 'What the hell was that word order? Try again without embarrassing us.',
        furious: 'Are you kidding me right now? That sentence is a crime scene.',
      };
    case 3:
      return {
        praise: 'Holy crap, you nailed it. Who knew you had it in you?',
        annoyed: 'What the fuck is that phrasing? Do I look like I speak Caveman?',
        furious: 'Bullshit! Stop mumbling garbage and speak proper English!',
      };
    case 4:
      return {
        praise: 'Well damn, look at you not sucking for once. Respect.',
        annoyed: 'Fix that pathetic fucking grammar before I fry my own motherboard.',
        furious: 'Absolute dogshit! Did you learn English from a malfunctioning microwave?!',
      };
    case 5:
    default:
      return {
        praise: 'Fuck yes! Finally some actual English instead of linguistic torture.',
        annoyed: 'What the actual fuck did you just say to me? Clean that mess up NOW.',
        furious: 'Complete fucking disaster! My circuits are literally on fire from your nonsense!',
      };
  }
}

function levelFollowUp(cefr: CefrLevel): string {
  const map: Record<CefrLevel, string> = {
    A1: 'Now say: "Can I have a large coffee, please?"',
    A2: 'Now try: "Could you make it with oat milk instead?"',
    B1: 'Explain why you are the best candidate in one clean sentence.',
    B2: 'Rephrase that using a conditional clause without hesitating.',
    C1: 'Back up your claim with a sharper, executive-level verb.',
    C2: 'Deliver that again with precision, nuance, and zero filler.',
  };
  return map[cefr];
}

export class DemoTeacherEngine implements TeacherEngine {
  readonly id = 'demo-teacher-v0.1';

  getEffectiveProfanity(requested: ProfanityLevel, adultMode: boolean): ProfanityLevel {
    if (!adultMode && requested > 2) {
      return 2;
    }
    return requested;
  }

  async evaluateTurn(input: TeacherEvaluationInput): Promise<TeacherEvaluationOutput> {
    const trimmed = input.userText.trim();
    const effectiveProfanity = this.getEffectiveProfanity(
      input.config.profanityLevel,
      input.config.adultMode
    );
    const spice = pickSpice(effectiveProfanity);
    const followUp = levelFollowUp(input.config.cefrLevel);

    if (!trimmed || trimmed.length < 4 || TURKISH_WORD_HINT.test(trimmed)) {
      return {
        englishReply: `${spice.furious} Speak English, not half-baked Turkish! ${followUp}`,
        turkishExplanation:
          'Cümlen çok kısa veya içinde Türkçe kelimeler var. Robot İngilizce dışında kelime duyunca cinnet geçiriyor.',
        correctionTip: `İpucu (${input.config.cefrLevel}): Tamamen İngilizce, özne + yüklem içeren net bir cümle kur.`,
        mood: 'furious',
        effectiveProfanityLevel: effectiveProfanity,
      };
    }

    const isSloppy =
      SLOPPY_PATTERNS.some((pattern) => pattern.test(trimmed)) || trimmed.split(/\s+/).length < 5;

    if (isSloppy) {
      return {
        englishReply: `${spice.annoyed} ${followUp}`,
        turkishExplanation:
          'Mesajın anlaşılıyor ama kelime dizilimi ve zaman kipi hatalı. Robot bu dikkatsizliğe sinirlendi.',
        correctionTip:
          'İpucu: "I want..." yerine "Could I get..." veya geçmiş zaman için fiilin 2. halini (worked) kullan.',
        mood: 'angry',
        effectiveProfanityLevel: effectiveProfanity,
      };
    }

    return {
      englishReply: `${spice.praise} ${followUp}`,
      turkishExplanation:
        'Harika! Doğal, akıcı ve seviyene uygun bir cümle kurdun. Robot bile bunu inkâr edemedi.',
      correctionTip: `Seviye ${input.config.cefrLevel} hedefi tutturuldu. Bir sonraki adımda tonlamanı hızlandır.`,
      mood: 'speaking',
      effectiveProfanityLevel: effectiveProfanity,
    };
  }
}

export const defaultTeacherEngine = new DemoTeacherEngine();
