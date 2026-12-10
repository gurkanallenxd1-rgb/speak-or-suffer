import { DEMO_SCENARIOS } from '@/data/scenarios';
import {
  CefrLevel,
  ProfanityLevel,
  RobotMood,
  SpeechSegment,
  TeacherConfig,
} from '@/types';

export interface TeacherEvaluationInput {
  userText: string;
  config: TeacherConfig;
  scenarioId?: string;
  stepIndex?: number;
  lastPromptEn?: string;
}

export interface TeacherEvaluationOutput {
  englishReply: string;
  turkishExplanation: string;
  correctionTip: string;
  mood: RobotMood;
  effectiveProfanityLevel: ProfanityLevel;
  speechSegments: SpeechSegment[];
  nextStepIndex: number;
  shouldAdvanceStep: boolean;
}

export interface TeacherEngine {
  readonly id: string;
  getEffectiveProfanity(requested: ProfanityLevel, adultMode: boolean): ProfanityLevel;
  evaluateTurn(input: TeacherEvaluationInput): Promise<TeacherEvaluationOutput>;
}

const SLOPPY_RULES: {
  pattern: RegExp;
  correctionEn: string;
  explanationTr: string;
}[] = [
  {
    pattern: /\bi no\b|\bno speak\b/i,
    correctionEn: 'I do not speak English fluently yet, but I am trying.',
    explanationTr:
      'İngilizcede olumsuz cümle kurarken fiilden önce "no" değil "do not / don\'t" kullanılır.',
  },
  {
    pattern: /\byesterday\b.*\bwork\b(?!ed)/i,
    correctionEn: 'I worked very hard yesterday.',
    explanationTr:
      '"Yesterday" (dün) geçmiş zaman belirttiği için fiilin 2. hali ("worked") kullanılmalıdır.',
  },
  {
    pattern: /\bgood at computer\b/i,
    correctionEn: 'I am good with computers.',
    explanationTr:
      '"I good at computer" cümlesinde "am" yardımcı fiili eksik ve "computers" çoğul veya "good with computers" kalıbı daha doğaldır.',
  },
  {
    pattern: /\bi want\b.*\bgive me\b|\bbig cold\b/i,
    correctionEn: 'Could I get a large iced coffee with milk, please?',
    explanationTr:
      'Sipariş verirken "big cold" veya "give me" yerine kibar ve doğal olan "large iced" ve "Could I get...?" kalıbını kullan.',
  },
];

const TURKISH_PATTERN =
  /[çğıöşüÇĞİÖŞÜ]|\b(merhaba|kahve|istiyorum|bir tane|bilmiyorum|nasıl|söylenir|yardım|demek|ama|soğuk|büyük|sütlü)\b/i;

function pickEnglishSpice(level: ProfanityLevel): {
  praise: string;
  turkishAssist: string;
  grammarFix: string;
  tooShort: string;
} {
  switch (level) {
    case 0:
      return {
        praise: 'Solid answer. You actually hit the target.',
        turkishAssist: 'Using Turkish is fine when learning. Here is how to say it in English:',
        grammarFix: 'Your meaning is clear, but that grammar needs an immediate fix.',
        tooShort: 'Too short. Give me a full English sentence.',
      };
    case 1:
      return {
        praise: 'Not bad, human. Your circuits are finally warming up.',
        turkishAssist: 'Asking in Turkish is allowed, lazybones. Say this in English:',
        grammarFix: 'Ugh, that word order hurts my sensors. Let us fix it:',
        tooShort: 'A two-word mumble is not a sentence. Try harder.',
      };
    case 2:
      return {
        praise: 'Damn, that was actually clean. Moving on!',
        turkishAssist: 'Alright, speaking Turkish is fine for help. Here is the English version:',
        grammarFix: 'What the hell was that tense? Fix this grammar right now:',
        tooShort: 'Stop whispering fragments and give me a proper sentence!',
      };
    case 3:
      return {
        praise: 'Holy crap, you nailed it. Next question!',
        turkishAssist: 'Okay, no shame in asking in Turkish. Use this damn phrase:',
        grammarFix: 'What the fuck is that phrasing? Here is how normal humans say it:',
        tooShort: 'Bullshit! Give me a complete sentence, not a grunt!',
      };
    case 4:
      return {
        praise: 'Well damn, look at you not sucking. Keep moving!',
        turkishAssist: 'Fine, use Turkish to ask, I will teach you. Say this in English:',
        grammarFix: 'Fix that pathetic fucking grammar before I fry my motherboard:',
        tooShort: 'Absolute nonsense! Give me a real English sentence!',
      };
    case 5:
    default:
      return {
        praise: 'Fuck yes! Clean English. Let us push harder!',
        turkishAssist: 'Use Turkish all you want to ask, now repeat this fucking English line:',
        grammarFix: 'Complete fucking grammar wreck! Study this fix and try again:',
        tooShort: 'My circuits are on fire from that empty mumble! Speak properly!',
      };
  }
}

function pickTurkishSpice(level: ProfanityLevel): {
  praise: string;
  turkishAssist: string;
  grammarFix: string;
  tooShort: string;
} {
  switch (level) {
    case 0:
      return {
        praise: 'Doğru ve temiz bir cevap. Yeni soruya geçiyoruz.',
        turkishAssist: 'Türkçe sorman sorun değil, İngilizcesini hemen öğretiyorum:',
        grammarFix: 'Ne demek istediğin anlaşılıyor ama gramer hatası var, birlikte düzeltelim:',
        tooShort: 'Cevabın çok kısa, tam bir İngilizce cümle kurmalısın.',
      };
    case 1:
      return {
        praise: 'Fena değil, nihayet devrelerin çalışmaya başladı. Sıradaki soru!',
        turkishAssist: 'Türkçe yardım istemen serbest ama tembellik yok, İngilizcesi şöyle:',
        grammarFix: 'Cümle dizilimin sensörlerimi ağrıttı. Doğrusunu öğren:',
        tooShort: 'İki kelimeyle kaçamazsın, düzgün bir cümle kur.',
      };
    case 2:
      return {
        praise: 'Vay be, taş gibi cümle kurdun. Sıradaki soruya geçtik!',
        turkishAssist: 'Türkçe sormanı hata saymıyorum, ama şimdi şu İngilizce kalıbı söyle:',
        grammarFix: 'Bu nasıl zaman kipi böyle? Hemen şu hatayı düzelt:',
        tooShort: 'Yarım yamalak mırıldanma, adam akıllı bir cümle kur!',
      };
    case 3:
      return {
        praise: 'Helal olsun lan, cuk oturdu! Yeni soruya geçiyoruz.',
        turkishAssist: 'Türkçe sormanda sıkıntı yok ama kafana sok şunu, İngilizcesi bu:',
        grammarFix: 'Bu ne biçim gramer arkadaş? Doğrusu şöyle olur:',
        tooShort: 'Saçmalama, tek kelimeyle kurtulamazsın! Tam cümle kur!',
      };
    case 4:
      return {
        praise: 'Sonunda be, çuvallamadan söyledin! Sıradaki soru geliyor.',
        turkishAssist: 'Türkçe sorabilirsin, öğretmek işim. Şimdi şu lanet İngilizce cümleyi söyle:',
        grammarFix: 'İşlemcimi yakacaksın bu bozuk gramerle! Şöyle düzelteceksin:',
        tooShort: 'Bu ne rezalet, bomboş konuşma! Adam gibi cümle kur!',
      };
    case 5:
    default:
      return {
        praise: 'İşte bu be! Kusursuz İngilizce. Sıradaki soruya geçiyoruz!',
        turkishAssist: 'Türkçe sorman serbest ama şimdi şu İngilizceyi ağzından düzgün çıkar:',
        grammarFix: 'Gramerin resmen enkaz altında! Şu düzeltmeye bak ve tekrar dene:',
        tooShort: 'Devrelerim alev aldı bu boş mırıltıdan! Doğru dürüst cümle kur!',
      };
  }
}

function getTurkishAssistTarget(userText: string, cefr: CefrLevel): {
  targetEn: string;
  explanationTr: string;
} {
  if (/kahve|süt|yulaf|soğuk|büyük/i.test(userText)) {
    return {
      targetEn: 'Could I get a large iced coffee with oat milk, please?',
      explanationTr:
        '"Büyük" için "large", "soğuk/buzlu" için "iced", "yulaf sütlü" için "with oat milk" kalıbını kullanırız.',
    };
  }
  if (/stres|hızlı|çalış/i.test(userText)) {
    return {
      targetEn: 'I work fast under pressure and deliver on time.',
      explanationTr:
        '"Baskı altında" anlamında "under pressure", "zamanında teslim etmek" için "deliver on time" kullanılır.',
    };
  }
  if (/piyasa|ortalama|maaş|kibar/i.test(userText)) {
    return {
      targetEn: 'This offer falls below the current market benchmark.',
      explanationTr:
        '"Piyasa ortalamasının altında kalıyor" ifadesini profesyonelce "falls below the market benchmark" şeklinde kurabilirsin.',
    };
  }

  const byLevel: Record<CefrLevel, { targetEn: string; explanationTr: string }> = {
    A1: {
      targetEn: 'Could you help me say this in English?',
      explanationTr: 'A1 seviyesinde Türkçe sorman normal; önce kısa ve net İngilizce kalıbı tekrar et.',
    },
    A2: {
      targetEn: 'How do I express that naturally in English?',
      explanationTr: 'A2 seviyesinde Türkçe desteğimiz açık; kalıbı İngilizce söyleyerek pekiştir.',
    },
    B1: {
      targetEn: 'Let me rephrase my point clearly in English.',
      explanationTr: 'B1 seviyesinde artık cümlelerin çoğunu İngilizce kurmaya odaklanmalısın.',
    },
    B2: {
      targetEn: 'In other words, my main point is clear.',
      explanationTr: 'B2 seviyesinde Türkçe yerine İngilizce açıklama kalıplarıyla devam et.',
    },
    C1: {
      targetEn: 'To articulate that precisely, I would frame it this way.',
      explanationTr: 'C1 seviyesinde Türkçe destek yerine nüanslı İngilizce ifadeler kullan.',
    },
    C2: {
      targetEn: 'Allow me to put that in sharper, idiomatic terms.',
      explanationTr: 'C2 seviyesinde ana dil akıcılığı hedefliyoruz; hedef cümleyi İngilizce kur.',
    },
  };
  return byLevel[cefr];
}

function pickNextScenarioStep(
  scenarioId: string | undefined,
  currentStepIndex: number,
  lastPromptEn?: string
): { questionEn: string; questionTr: string; nextStepIndex: number } {
  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[0];
  const steps = scenario.steps;
  if (!steps || steps.length === 0) {
    return {
      questionEn: 'Tell me more in a full English sentence.',
      questionTr: 'Tam bir İngilizce cümleyle devam et.',
      nextStepIndex: 0,
    };
  }

  let candidateIndex = currentStepIndex % steps.length;
  if (lastPromptEn && steps[candidateIndex].questionEn === lastPromptEn && steps.length > 1) {
    candidateIndex = (candidateIndex + 1) % steps.length;
  }

  return {
    questionEn: steps[candidateIndex].questionEn,
    questionTr: steps[candidateIndex].questionTr,
    nextStepIndex: (candidateIndex + 1) % steps.length,
  };
}

function buildSpeechSegments(
  config: TeacherConfig,
  parts: { enMain: string; trMain: string; nextEn?: string; nextTr?: string }
): SpeechSegment[] {
  if (config.speechLanguage === 'tr') {
    const trText = [parts.trMain, parts.nextTr].filter(Boolean).join(' ');
    return [
      { text: trText, lang: 'tr-TR' },
      ...(parts.nextEn ? [{ text: parts.nextEn, lang: 'en-US' as const }] : []),
    ];
  }

  if (config.speechLanguage === 'mixed') {
    const segments: SpeechSegment[] = [
      { text: parts.enMain, lang: 'en-US' },
      { text: parts.trMain, lang: 'tr-TR' },
    ];
    if (parts.nextEn) {
      segments.push({ text: parts.nextEn, lang: 'en-US' });
    }
    return segments;
  }

  // 'en'
  return [
    {
      text: [parts.enMain, parts.nextEn].filter(Boolean).join(' '),
      lang: 'en-US',
    },
  ];
}

export class DemoTeacherEngine implements TeacherEngine {
  readonly id = 'demo-teacher-v0.2';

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
    const enSpice = pickEnglishSpice(effectiveProfanity);
    const trSpice = pickTurkishSpice(effectiveProfanity);
    const currentStep = input.stepIndex ?? 0;

    // 1. Turkish word usage or help-seeking -> NOT an automatic failure! Teach & guide.
    if (TURKISH_PATTERN.test(trimmed)) {
      const assist = getTurkishAssistTarget(trimmed, input.config.cefrLevel);
      const mood: RobotMood = effectiveProfanity >= 3 ? 'angry' : 'speaking';
      const englishReply = `${enSpice.turkishAssist} "${assist.targetEn}"`;
      const turkishExplanation = `${trSpice.turkishAssist} "${assist.targetEn}". ${assist.explanationTr}`;

      return {
        englishReply,
        turkishExplanation,
        correctionTip: `Hedef Cümle (${input.config.cefrLevel}): "${assist.targetEn}" — Şimdi bunu İngilizce söylemeyi dene.`,
        mood,
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.turkishAssist,
          trMain: `${trSpice.turkishAssist} ${assist.explanationTr}`,
          nextEn: assist.targetEn,
          nextTr: 'Şimdi bunu İngilizce tekrar et.',
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 2. Too short / empty input
    if (!trimmed || trimmed.length < 4 || trimmed.split(/\s+/).length < 3) {
      return {
        englishReply: `${enSpice.tooShort}`,
        turkishExplanation: `${trSpice.tooShort}`,
        correctionTip: `İpucu (${input.config.cefrLevel}): En az özne + yüklem içeren tam bir İngilizce cümle kur.`,
        mood: 'furious',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.tooShort,
          trMain: trSpice.tooShort,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 3. Specific grammar errors -> explain and correct!
    const matchedRule = SLOPPY_RULES.find((r) => r.pattern.test(trimmed));
    if (matchedRule) {
      const englishReply = `${enSpice.grammarFix} "${matchedRule.correctionEn}"`;
      const turkishExplanation = `${trSpice.grammarFix} ${matchedRule.explanationTr}`;

      return {
        englishReply,
        turkishExplanation,
        correctionTip: `Doğrusu: "${matchedRule.correctionEn}"`,
        mood: 'angry',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.grammarFix,
          trMain: `${trSpice.grammarFix} ${matchedRule.explanationTr}`,
          nextEn: matchedRule.correctionEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 4. Correct / solid English answer -> praise & ADVANCE to next question (never repeat!)
    const nextStep = pickNextScenarioStep(
      input.scenarioId,
      currentStep,
      input.lastPromptEn
    );

    const isBeginner = input.config.cefrLevel === 'A1' || input.config.cefrLevel === 'A2';
    const isAdvanced = input.config.cefrLevel === 'C1' || input.config.cefrLevel === 'C2';

    const cefrNoteTr = isBeginner
      ? 'A1–A2 Türkçe destekli mod: Harika söyledin, şimdi yeni soruyu basit İngilizceyle yanıtla.'
      : isAdvanced
      ? 'C1–C2 ileri düzey: İfadelerin güçlü. Bir sonraki soruda daha keskin ve deyimsel yanıt ver.'
      : 'B1–B2 İngilizce ağırlıklı mod: Akıcı ilerliyorsun, yeni soruya İngilizce devam et.';

    return {
      englishReply: `${enSpice.praise} ${nextStep.questionEn}`,
      turkishExplanation: `${trSpice.praise} Yeni soru: "${nextStep.questionTr}" (${cefrNoteTr})`,
      correctionTip: `Yeni Soru (${input.config.cefrLevel}): ${nextStep.questionEn}`,
      mood: 'speaking',
      effectiveProfanityLevel: effectiveProfanity,
      speechSegments: buildSpeechSegments(input.config, {
        enMain: enSpice.praise,
        trMain: trSpice.praise,
        nextEn: nextStep.questionEn,
        nextTr: nextStep.questionTr,
      }),
      nextStepIndex: nextStep.nextStepIndex,
      shouldAdvanceStep: true,
    };
  }
}

export const defaultTeacherEngine = new DemoTeacherEngine();
