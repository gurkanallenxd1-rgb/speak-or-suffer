import { DEMO_SCENARIOS } from '@/data/scenarios';
import {
  CefrLevel,
  DialogueTurn,
  EvaluationStatus,
  ProfanityLevel,
  RobotMood,
  SpeechSegment,
  TeacherConfig,
  WordErrorHighlight,
} from '@/types';

export interface TeacherEvaluationInput {
  userText: string;
  config: TeacherConfig;
  scenarioId?: string;
  stepIndex?: number;
  lastPromptEn?: string;
  history?: DialogueTurn[];
}

export interface TeacherEvaluationOutput {
  englishReply: string;
  turkishExplanation: string;
  correctionTip: string;
  correctSentenceEn: string;
  evaluationStatus: EvaluationStatus;
  highlightedErrors: WordErrorHighlight[];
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

const TURKISH_PATTERN =
  /[çğıöşüÇĞİÖŞÜ]|\b(merhaba|kahve|istiyorum|bir tane|bilmiyorum|nasıl|söylenir|yardım|demek|ama|soğuk|büyük|sütlü|piyasa|kibar)\b/i;

const COMMON_ENGLISH_WORDS = new Set([
  // Pronouns, determiners, prepositions, conjunctions
  'i', 'me', 'my', 'mine', 'you', 'your', 'yours', 'we', 'our', 'ours', 'they', 'them', 'their',
  'he', 'him', 'his', 'she', 'her', 'hers', 'it', 'its', 'this', 'that', 'these', 'those',
  'a', 'an', 'the', 'and', 'or', 'but', 'so', 'because', 'if', 'when', 'while', 'given', 'since',
  'in', 'on', 'at', 'to', 'for', 'with', 'without', 'by', 'from', 'of', 'about', 'under', 'over',
  'into', 'through', 'during', 'before', 'after', 'than', 'as', 'not', 'no', 'yes', 'just', 'only',
  'also', 'too', 'very', 'more', 'most', 'less', 'well', 'now', 'today', 'yesterday', 'tomorrow',
  // Auxiliaries, modals, common verbs
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'can', 'could', 'would', 'will', 'shall', 'should', 'may', 'might', 'must',
  'get', 'got', 'want', 'wanted', 'like', 'liked', 'take', 'took', 'make', 'made', 'give', 'gave',
  'go', 'went', 'come', 'came', 'see', 'saw', 'know', 'knew', 'think', 'thought', 'feel', 'felt',
  'work', 'worked', 'working', 'solve', 'solved', 'solving', 'fix', 'fixed', 'hire', 'hired',
  'pay', 'paying', 'paid', 'eat', 'drink', 'order', 'need', 'needed', 'apologize', 'sorry',
  'spearheaded', 'reflects', 'increased', 'expanded', 'saved', 'delivered', 'deliver', 'prioritize',
  'communicate', 'agree', 'commit', 'sign', 'counter', 'lead', 'leading', 'grow', 'mentor', 'mentoring',
  'set', 'polish', 'polishing', 'deserve', 'bought', 'playing', 'try', 'trying', 'say', 'speak',
  'stay', 'prefer', 'choose', 'help', 'mean', 'put', 'keep', 'turn', 'start', 'finish',
  // Polite & conversational
  'hi', 'hello', 'hey', 'please', 'thanks', 'thank', 'excuse', 'pardon', 'actually', 'definitely',
  'really', 'maybe', 'probably', 'everything', 'nothing', 'anything', 'something', 'everyone',
  // Scenario vocabulary (coffee, interview, salary, everyday)
  'coffee', 'americano', 'latte', 'espresso', 'cappuccino', 'mocha', 'tea', 'water', 'juice',
  'milk', 'oat', 'almond', 'soy', 'regular', 'black', 'cream', 'sugar', 'ice', 'iced', 'hot', 'cold',
  'small', 'medium', 'large', 'tall', 'grande', 'big', 'cup', 'size', 'fresh', 'croissant', 'muffin',
  'sandwich', 'cake', 'cookie', 'food', 'pizza', 'cheese', 'extra', 'here', 'takeaway', 'card', 'cash',
  'apple', 'one', 'two', 'three', 'four', 'five', 'ten', 'twenty', 'eighteen', 'percent',
  'delay', 'late', 'early', 'time', 'hard', 'fast', 'quick', 'quickly', 'calm', 'complex', 'simple',
  'problem', 'problems', 'issue', 'bug', 'project', 'projects', 'system', 'client', 'team', 'company',
  'job', 'last', 'year', 'years', 'three', 'month', 'months', 'quarter', 'annual', 'daily',
  'ownership', 'experience', 'skills', 'skill', 'weakness', 'strength', 'detail', 'details',
  'deadline', 'deadlines', 'pressure', 'tight', 'strict', 'timeboxes', 'critical', 'bottleneck',
  'deployment', 'senior', 'junior', 'juniors', 'impact', 'high', 'results', 'computer', 'computers',
  'revenue', 'growth', 'market', 'value', 'proposal', 'entitlement', 'compensation', 'salary',
  'base', 'equity', 'bonus', 'stock', 'options', 'vesting', 'structure', 'package', 'benchmark',
  'margin', 'retention', 'enterprise', 'recurring', 'budget', 'leadership', 'architecture',
  'autonomy', 'onboarding', 'velocity', 'multiplier', 'multiplies', 'risk', 'terms', 'final',
  'performance', 'linked', 'grants', 'quarterly', 'current', 'expensive', 'money', 'bro', 'stuff',
  'weather', 'sunny', 'outside', 'blue', 'jacket', 'mall', 'elephant', 'moon', 'table', 'sky',
  'english', 'good', 'bad', 'great', 'nice', 'fine', 'better', 'best', 'new', 'old', 'full',
]);

const GRAMMAR_RULES: {
  pattern: RegExp;
  tokenExtractor: (text: string) => string;
  reasonTr: string;
  suggestion: string;
}[] = [
  {
    pattern: /\bi\s+no\b|\bno\s+speak\b/i,
    tokenExtractor: (t) => t.match(/\bi\s+no\b|\bno\s+speak\b/i)?.[0] ?? 'no',
    reasonTr: 'İngilizcede fiili olumsuz yapmak için "no" değil "do not / don\'t" kullanılır.',
    suggestion: "do not / don't",
  },
  {
    pattern: /\b(i|you|we|they)\s+is\b|\b(he|she|it)\s+are\b|\bi\s+are\b/i,
    tokenExtractor: (t) =>
      t.match(/\b(i|you|we|they)\s+is\b|\b(he|she|it)\s+are\b|\bi\s+are\b/i)?.[0] ?? 'is/are',
    reasonTr: 'Özne-yüklem uyumu hatalı ("I am", "you/we/they are", "he/she/it is" olmalı).',
    suggestion: 'am / is / are',
  },
  {
    pattern: /\b(he|she|it)\s+don'?t\b/i,
    tokenExtractor: (t) => t.match(/\b(he|she|it)\s+don'?t\b/i)?.[0] ?? "don't",
    reasonTr: '3. tekil şahıslarda (he/she/it) "don\'t" yerine "doesn\'t" kullanılır.',
    suggestion: "doesn't",
  },
  {
    pattern: /\byesterday\b.*\b(work|go|buy|see|eat|make)\b|\b(work|go|buy|see|eat|make)\b.*\byesterday\b/i,
    tokenExtractor: (t) =>
      t.match(/\b(work|go|buy|see|eat|make)\b/i)?.[0] ?? 'yesterday',
    reasonTr: '"Yesterday" geçmiş zaman belirttiği için fiilin 2. hali (worked, went, bought...) kullanılmalıdır.',
    suggestion: 'worked / went / bought',
  },
  {
    pattern: /\bi\s+(good|late|happy|ready|sorry|tired)\b/i,
    tokenExtractor: (t) => t.match(/\bi\s+(good|late|happy|ready|sorry|tired)\b/i)?.[0] ?? 'I ...',
    reasonTr: 'Sıfattan önce "am" yardımcı fiili eksik ("I am good / I am late" olmalı).',
    suggestion: 'I am ...',
  },
  {
    pattern: /\bgood at computer\b/i,
    tokenExtractor: () => 'good at computer',
    reasonTr: '"Good with computers" veya "good at using computers" şeklinde çoğul/doğal kalıp kullanılmalı.',
    suggestion: 'good with computers',
  },
  {
    pattern: /\ba\s+(iced|oat|apple|espresso|american|hour)\b|\ban\s+(coffee|large|medium|small|croissant|latte)\b/i,
    tokenExtractor: (t) =>
      t.match(/\ba\s+(iced|oat|apple|espresso|american|hour)\b|\ban\s+(coffee|large|medium|small|croissant|latte)\b/i)?.[0] ?? 'a/an',
    reasonTr: 'Sesli harf sesiyle başlayan kelimelerden önce "an", sessiz harfle başlayanlardan önce "a" kullanılır.',
    suggestion: 'a / an',
  },
  {
    pattern: /\b(two|three|four|five)\s+(coffee|croissant|latte|americano|muffin)\b/i,
    tokenExtractor: (t) =>
      t.match(/\b(two|three|four|five)\s+(coffee|croissant|latte|americano|muffin)\b/i)?.[0] ?? 'plural',
    reasonTr: 'Birden fazla adet belirtirken isim çoğul (-s) eki almalıdır.',
    suggestion: 'coffees / croissants',
  },
  {
    pattern: /\bbig\s+cold\b/i,
    tokenExtractor: (t) => t.match(/\bbig\s+cold\b/i)?.[0] ?? 'big cold',
    reasonTr: 'İçeceklerde boyut ve sıcaklık için "big cold" değil "large iced" kullanılır.',
    suggestion: 'large iced',
  },
  {
    pattern: /\bwant\s+coffee\b/i,
    tokenExtractor: (t) => t.match(/\bwant\s+coffee\b/i)?.[0] ?? 'want coffee',
    reasonTr: 'Sipariş verirken "I want coffee" yerine "I would like a coffee" veya "Could I get..." daha doğaldır.',
    suggestion: 'Could I get a coffee',
  },
  {
    pattern: /\bplease\s+give\s+me\b|\bgive\s+me\b/i,
    tokenExtractor: (t) => t.match(/\bplease\s+give\s+me\b|\bgive\s+me\b/i)?.[0] ?? 'give me',
    reasonTr: '"Give me" emir kipi gibi kaba durur; bunun yerine "Could I get..." kullan.',
    suggestion: 'Could I get...',
  },
  {
    pattern: /\bmore\s+(cheap|fast|good|big|small)\b/i,
    tokenExtractor: (t) => t.match(/\bmore\s+(cheap|fast|good|big|small)\b/i)?.[0] ?? 'more',
    reasonTr: 'Kısa sıfatlarda "more" yerine "-er" veya düzensiz biçim (cheaper, faster, better) kullanılır.',
    suggestion: 'cheaper / faster / better',
  },
];

const VERIFIED_VALID_STARTERS = [
  /^(hi|hello|hey|yes|no|actually|sorry|excuse me|please|just|to go|for here|oat milk|black|large|medium|small)\b/i,
  /^(i|we|you|they|he|she|it|my|our|this|that)\s+(am|'m|are|'re|is|'s|have|'ve|had|would|'d|will|'ll|can|could|should|apologize|solve|worked|work|increased|expanded|prioritize|see|think|prefer|need|agree|want\s+to)\b/i,
  /^(could|can|would|may|do)\s+(i|we|you)\b/i,
  /^(given|under|at|in|during|with|because|align)\b/i,
];

function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function isKnownOrValidEnglishWord(word: string): boolean {
  const clean = word.replace(/^'+|'+$/g, '');
  if (!clean) return true;
  if (/^\d+$/.test(clean)) return true;
  if (COMMON_ENGLISH_WORDS.has(clean)) return true;
  // Common contractions
  if (
    /^(i'm|i'd|i'll|i've|don't|doesn't|didn't|can't|couldn't|wouldn't|won't|it's|that's|we're|they're)$/.test(
      clean
    )
  ) {
    return true;
  }
  return false;
}

function isLikelyGibberish(word: string): boolean {
  if (word.length >= 6 && /[bcdfghjklmnpqrstvwxz]{5,}/i.test(word)) return true;
  if (/(.)\1\1\1/i.test(word)) return true;
  if (/^(asdf|qwer|zxcv|hjkl|bnm|fgh)/i.test(word)) return true;
  return false;
}

export function getActivePromptContext(scenarioId: string | undefined, stepIndex: number) {
  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[0];
  if (stepIndex <= 0 || !scenario.steps.length) {
    return {
      scenario,
      questionEn: scenario.openerEn,
      questionTr: scenario.openerTr,
      expectedKeywords: scenario.openerKeywords,
      sampleCorrectEn: scenario.openerSampleCorrectEn,
    };
  }
  const step = scenario.steps[(stepIndex - 1) % scenario.steps.length];
  return {
    scenario,
    questionEn: step.questionEn,
    questionTr: step.questionTr,
    expectedKeywords: step.expectedKeywords,
    sampleCorrectEn: step.sampleCorrectEn,
  };
}

export function getNextPrompt(scenarioId: string | undefined, nextStepIndex: number) {
  const scenario =
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[0];
  const step = scenario.steps[(nextStepIndex - 1) % scenario.steps.length];
  return {
    questionEn: step.questionEn,
    questionTr: step.questionTr,
  };
}

function pickEnglishSpice(level: ProfanityLevel) {
  switch (level) {
    case 0:
      return {
        praise: 'Solid answer. You actually hit the target.',
        turkishAssist: 'Asking in Turkish is fine while learning. Say this in English:',
        grammarFix: 'That grammar needs fixing before we move on.',
        offTopic: 'That does not answer my question. Stay on topic!',
        unverified: 'I cannot verify that phrasing as a clean answer yet. Use this verified form:',
        cefrLow: 'Too basic for this CEFR level. Upgrade your phrasing:',
      };
    case 1:
      return {
        praise: 'Not bad, human. Your circuits are finally warming up.',
        turkishAssist: 'Turkish help is allowed, lazybones. Now say this in English:',
        grammarFix: 'Ugh, that word order hurts my sensors. Fix it first:',
        offTopic: 'Hello? Are you even listening to my question? Answer what I asked!',
        unverified: 'Weird phrasing—I cannot pass that. Repeat this clear version:',
        cefrLow: 'That sounds way too elementary for this level. Step it up:',
      };
    case 2:
      return {
        praise: 'Damn, that was actually clean. Moving on!',
        turkishAssist: 'Speaking Turkish to ask is fine. Now nail this English line:',
        grammarFix: 'What the hell was that grammar? Fix it before we continue:',
        offTopic: 'Wrong topic! Stop dodging my question and answer properly!',
        unverified: 'I cannot verify that mess as correct. Say it cleanly like this:',
        cefrLow: 'Weak vocabulary for this CEFR tier. Raise your game:',
      };
    case 3:
      return {
        praise: 'Holy crap, you nailed it. Next question!',
        turkishAssist: 'No shame in asking in Turkish. Now say this damn sentence:',
        grammarFix: 'What the fuck is that phrasing? Fix your grammar first:',
        offTopic: 'Are you fucking kidding me? That has nothing to do with my question!',
        unverified: 'Cannot verify that weird sentence. Stop guessing and use this:',
        cefrLow: 'Pathetic phrasing for this level. Speak like an adult:',
      };
    case 4:
      return {
        praise: 'Well damn, look at you not sucking. Keep moving!',
        turkishAssist: 'Use Turkish to ask, fine—now repeat this fucking English line:',
        grammarFix: 'Fix that pathetic fucking grammar before I fry my motherboard:',
        offTopic: 'Off-topic bullshit! Answer the actual question right now!',
        unverified: 'I will not pass unverified nonsense. Say this verified line:',
        cefrLow: 'Way too weak for this level! Use sharper English:',
      };
    case 5:
    default:
      return {
        praise: 'Fuck yes! Clean English. Let us push harder!',
        turkishAssist: 'Ask in Turkish all you want, now get this fucking sentence right:',
        grammarFix: 'Complete fucking grammar wreck! Fix it NOW or stay stuck here:',
        offTopic: 'What the actual fuck?! Did you even read my question?! Stay on topic!',
        unverified: 'I cannot verify that gibberish! Say the actual correct sentence:',
        cefrLow: 'Trash-tier phrasing for this level! Give me real C-level English:',
      };
  }
}

function pickTurkishSpice(level: ProfanityLevel) {
  switch (level) {
    case 0:
      return {
        praise: 'Doğru ve temiz bir cevap. Yeni soruya geçiyoruz.',
        turkishAssist: 'Türkçe sorman sorun değil, İngilizcesini hemen öğretiyorum:',
        grammarFix: 'Gramer ve kelime hatası var; düzeltmeden sonraki soruya geçmiyoruz.',
        offTopic: 'Cümle soruyla alakasız. Sorulan konuya odaklanmalısın.',
        unverified: 'Bu ifadeyi demo motoruyla kesin doğru olarak doğrulayamadım; doğrusunu dene:',
        cefrLow: 'Bu cevap seçili CEFR seviyesi için fazla basit kaldı.',
      };
    case 1:
      return {
        praise: 'Fena değil, nihayet devrelerin çalışmaya başladı. Sıradaki soru!',
        turkishAssist: 'Türkçe yardım istemen serbest ama şimdi İngilizce söyle:',
        grammarFix: 'Bu hatalı yapıyla seni bir yere geçirmem. Önce düzelt:',
        offTopic: 'Soruyu dinledin mi? Konudan tamamen saptın, alakalı cevap ver.',
        unverified: 'Bu cümleyi güvenli şekilde doğrulayamadım; şu net kalıbı kullan:',
        cefrLow: 'Bu seviye için fazla ilkel bir cümle, biraz kalite kat.',
      };
    case 2:
      return {
        praise: 'Vay be, taş gibi cümle kurdun. Sıradaki soruya geçtik!',
        turkishAssist: 'Türkçe sormanı hata saymıyorum, ama şimdi şu İngilizce kalıbı söyle:',
        grammarFix: 'Hatalı kelimelerle bir sonraki soruya geçemezsin! Şunları düzelt:',
        offTopic: 'Alakasız saçmalama! Sorduğum soruya cevap ver.',
        unverified: 'Bunu doğru sayamam, demo motoru bu yapıyı doğrulayamadı. Doğrusunu söyle:',
        cefrLow: 'Seçtiğin seviyeye göre çok zayıf kaldı, daha güçlü cümle kur.',
      };
    case 3:
      return {
        praise: 'Helal olsun lan, cuk oturdu! Yeni soruya geçiyoruz.',
        turkishAssist: 'Türkçe sormanda sıkıntı yok ama şimdi kafana sok şunu:',
        grammarFix: 'Bu ne biçim gramer arkadaş? Düzeltene kadar buradasın:',
        offTopic: 'Lan ben ne sordum sen ne diyorsun?! Soruya dön!',
        unverified: 'Bu ifadeyi doğrulayamadım, kafama göre doğru saymam. Şunu söyle:',
        cefrLow: 'Bu seviyede böyle çocuk cümlesi mi kurulur? Toparlan!',
      };
    case 4:
      return {
        praise: 'Sonunda be, çuvallamadan söyledin! Sıradaki soru geliyor.',
        turkishAssist: 'Türkçe sorabilirsin, öğretmek işim. Şimdi şu İngilizce cümleyi söyle:',
        grammarFix: 'İşlemcimi yakacaksın bu bozuk gramerle! Düzeltmeden geçemezsin:',
        offTopic: 'Konu dışı zırvalama! Sorduğum soruya adam gibi cevap ver!',
        unverified: 'Doğrulanamayan cümleyi geçirmem! Şu doğru cümleyi tekrar et:',
        cefrLow: 'Bu seviyeye yakışmayan tembel bir cümle. Seviyeni yükselt!',
      };
    case 5:
    default:
      return {
        praise: 'İşte bu be! Kusursuz İngilizce. Sıradaki soruya geçiyoruz!',
        turkishAssist: 'Türkçe sorman serbest ama şimdi şu İngilizceyi ağzından düzgün çıkar:',
        grammarFix: 'Gramerin resmen enkaz altında! Bunu düzeltene kadar buradan çıkış yok:',
        offTopic: 'Ne alaka be?! Soruyu okumadan mı sallıyorsun?! Konuya dön!',
        unverified: 'Bu uydurma cümleyi kesinlikle doğru saymam! Şu doğru kalıbı söyle:',
        cefrLow: 'Bu seviye için tam bir fiyasko! Kaliteli İngilizce kur!',
      };
  }
}

function getTurkishAssistTarget(userText: string, fallbackCorrectEn: string): {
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
        '"Piyasa ortalamasının altında kalıyor" ifadesini profesyonelce "falls below the current market benchmark" şeklinde kurabilirsin.',
    };
  }

  return {
    targetEn: fallbackCorrectEn,
    explanationTr: 'Türkçe sorduğun için hata saymadım; şimdi hedef İngilizce cümleyi sesli veya yazılı dene.',
  };
}

export function buildSpeechSegments(
  config: TeacherConfig,
  parts: { enMain: string; trMain: string; correctEn?: string; nextEn?: string; nextTr?: string }
): SpeechSegment[] {
  if (config.speechLanguage === 'tr') {
    const trText = [parts.trMain, parts.nextTr].filter(Boolean).join(' ');
    const segments: SpeechSegment[] = [{ text: trText, lang: 'tr-TR' }];
    if (parts.correctEn) {
      segments.push({ text: parts.correctEn, lang: 'en-US' });
    } else if (parts.nextEn) {
      segments.push({ text: parts.nextEn, lang: 'en-US' });
    }
    return segments;
  }

  if (config.speechLanguage === 'mixed') {
    const segments: SpeechSegment[] = [
      { text: parts.enMain, lang: 'en-US' },
      { text: parts.trMain, lang: 'tr-TR' },
    ];
    if (parts.correctEn) {
      segments.push({ text: parts.correctEn, lang: 'en-US' });
    } else if (parts.nextEn) {
      segments.push({ text: parts.nextEn, lang: 'en-US' });
    }
    return segments;
  }

  // 'en'
  return [
    {
      text: [parts.enMain, parts.correctEn, parts.nextEn].filter(Boolean).join(' '),
      lang: 'en-US',
    },
  ];
}

export class DemoTeacherEngine implements TeacherEngine {
  readonly id = 'demo-teacher-v0.3';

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
    const promptCtx = getActivePromptContext(input.scenarioId, currentStep);
    const fallbackCorrectEn = promptCtx.sampleCorrectEn;

    // 1. Turkish help-seeking -> NOT an automatic failure, stays on current step until answered in English
    if (TURKISH_PATTERN.test(trimmed)) {
      const assist = getTurkishAssistTarget(trimmed, fallbackCorrectEn);
      const mood: RobotMood = effectiveProfanity >= 3 ? 'angry' : 'speaking';

      return {
        englishReply: `${enSpice.turkishAssist} "${assist.targetEn}"`,
        turkishExplanation: `${trSpice.turkishAssist} ${assist.explanationTr}`,
        correctionTip: `Hedef Cümle (${input.config.cefrLevel}): "${assist.targetEn}" — Şimdi bunu İngilizce söyle.`,
        correctSentenceEn: assist.targetEn,
        evaluationStatus: 'turkish_assist',
        highlightedErrors: [],
        mood,
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.turkishAssist,
          trMain: `${trSpice.turkishAssist} ${assist.explanationTr}`,
          correctEn: assist.targetEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 2. Empty or too short
    const words = tokenizeWords(trimmed);
    if (!trimmed || trimmed.length < 3 || words.length < 2) {
      return {
        englishReply: `${enSpice.grammarFix} "${fallbackCorrectEn}"`,
        turkishExplanation: `${trSpice.grammarFix} Cevabın çok kısa; eksiksiz bir İngilizce cümle kurmalısın.`,
        correctionTip: `Doğru Cümle: "${fallbackCorrectEn}"`,
        correctSentenceEn: fallbackCorrectEn,
        evaluationStatus: 'incorrect',
        highlightedErrors: [
          {
            token: trimmed || '(boş)',
            reasonTr: 'Tam bir İngilizce cümle kurmak için en az özne ve yüklem (veya geçerli kısa yanıt) gerekir.',
            suggestion: fallbackCorrectEn,
          },
        ],
        mood: 'furious',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.grammarFix,
          trMain: trSpice.grammarFix,
          correctEn: fallbackCorrectEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 3. Unknown / gibberish word check (prevents random words passing!)
    const unknownWords = words.filter(
      (w) => isLikelyGibberish(w) || !isKnownOrValidEnglishWord(w)
    );
    const grammarErrors: WordErrorHighlight[] = [];

    for (const badWord of unknownWords) {
      grammarErrors.push({
        token: badWord,
        reasonTr: isLikelyGibberish(badWord)
          ? 'Anlamsız harf dizisi / geçersiz kelime.'
          : 'Bu kelime demo sözlüğünde doğrulanamadı veya yazım hatası içeriyor.',
      });
    }

    // 4. Grammar, word usage & sentence structure rules
    for (const rule of GRAMMAR_RULES) {
      if (rule.pattern.test(trimmed)) {
        grammarErrors.push({
          token: rule.tokenExtractor(trimmed),
          reasonTr: rule.reasonTr,
          suggestion: rule.suggestion,
        });
      }
    }

    if (grammarErrors.length > 0) {
      const firstReason = grammarErrors[0].reasonTr;
      return {
        englishReply: `${enSpice.grammarFix} "${fallbackCorrectEn}"`,
        turkishExplanation: `${trSpice.grammarFix} ${firstReason}`,
        correctionTip: `Doğru Cümle: "${fallbackCorrectEn}"`,
        correctSentenceEn: fallbackCorrectEn,
        evaluationStatus: 'incorrect',
        highlightedErrors: grammarErrors,
        mood: grammarErrors.length >= 2 || unknownWords.length > 0 ? 'furious' : 'angry',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.grammarFix,
          trMain: `${trSpice.grammarFix} ${firstReason}`,
          correctEn: fallbackCorrectEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 5. Relevance check against current question
    const isRelevant = promptCtx.expectedKeywords.some((kw) =>
      words.includes(kw.toLowerCase())
    );
    if (!isRelevant) {
      return {
        englishReply: `${enSpice.offTopic} Try: "${fallbackCorrectEn}"`,
        turkishExplanation: `${trSpice.offTopic} Şu anki soru: "${promptCtx.questionTr}".`,
        correctionTip: `Konuya Uygun Doğru Cümle: "${fallbackCorrectEn}"`,
        correctSentenceEn: fallbackCorrectEn,
        evaluationStatus: 'off_topic',
        highlightedErrors: [
          {
            token: trimmed,
            reasonTr: `Cümle şu anki soruyla ("${promptCtx.questionTr}") ilgili anahtar anlamı taşımııyor.`,
            suggestion: fallbackCorrectEn,
          },
        ],
        mood: 'angry',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.offTopic,
          trMain: `${trSpice.offTopic} Doğru örnek:`,
          correctEn: fallbackCorrectEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 6. CEFR level check (C1-C2 rejects overly simplistic / slangy replies)
    const isAdvancedTier = input.config.cefrLevel === 'C1' || input.config.cefrLevel === 'C2';
    const hasCasualSlang = /\b(bro|stuff|things|very expensive|need money)\b/i.test(trimmed);
    if (isAdvancedTier && (words.length < 7 || hasCasualSlang)) {
      return {
        englishReply: `${enSpice.cefrLow} "${fallbackCorrectEn}"`,
        turkishExplanation: `${trSpice.cefrLow} ${input.config.cefrLevel} seviyesinde daha gelişmiş kelime ve cümle yapısı beklenir.`,
        correctionTip: `${input.config.cefrLevel} Hedef Cümle: "${fallbackCorrectEn}"`,
        correctSentenceEn: fallbackCorrectEn,
        evaluationStatus: 'incorrect',
        highlightedErrors: [
          {
            token: hasCasualSlang ? 'günlük/zayıf ifade' : trimmed,
            reasonTr: `${input.config.cefrLevel} düzeyi için fazla kısa veya gündelik; daha profesyonel/nüanslı bir yapı kullan.`,
            suggestion: fallbackCorrectEn,
          },
        ],
        mood: 'angry',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.cefrLow,
          trMain: trSpice.cefrLow,
          correctEn: fallbackCorrectEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 7. Verified English structure check (NEVER pass unverified arbitrary sentences!)
    const hasVerifiedStructure = VERIFIED_VALID_STARTERS.some((re) => re.test(trimmed));
    if (!hasVerifiedStructure) {
      return {
        englishReply: `${enSpice.unverified} "${fallbackCorrectEn}"`,
        turkishExplanation: `${trSpice.unverified} Cümle yapın demo doğrulayıcı tarafından tam onaylanamadı.`,
        correctionTip: `Doğrulanmış Örnek: "${fallbackCorrectEn}"`,
        correctSentenceEn: fallbackCorrectEn,
        evaluationStatus: 'unverified',
        highlightedErrors: [
          {
            token: trimmed,
            reasonTr: 'Cümle başlangıcı veya dizilimi doğrulanamadı; özne + yüklem içeren net bir yapı kullan.',
            suggestion: fallbackCorrectEn,
          },
        ],
        mood: 'angry',
        effectiveProfanityLevel: effectiveProfanity,
        speechSegments: buildSpeechSegments(input.config, {
          enMain: enSpice.unverified,
          trMain: trSpice.unverified,
          correctEn: fallbackCorrectEn,
        }),
        nextStepIndex: currentStep,
        shouldAdvanceStep: false,
      };
    }

    // 8. Verified CORRECT answer -> praise & ADVANCE to next question!
    const nextStepIndex = currentStep + 1;
    const nextPrompt = getNextPrompt(input.scenarioId, nextStepIndex);
    const isBeginner = input.config.cefrLevel === 'A1' || input.config.cefrLevel === 'A2';
    const cefrNoteTr = isBeginner
      ? 'A1–A2 Türkçe destekli mod: Harika söyledin, yeni soruyu basit İngilizceyle yanıtla.'
      : isAdvancedTier
      ? 'C1–C2 ileri düzey: Güçlü ifade. Sıradaki soruya geçiyoruz.'
      : 'B1–B2 İngilizce ağırlıklı mod: Doğru ve alakalı cevap. Yeni soruya geçiyoruz.';

    return {
      englishReply: `${enSpice.praise} ${nextPrompt.questionEn}`,
      turkishExplanation: `${trSpice.praise} Yeni soru: "${nextPrompt.questionTr}" (${cefrNoteTr})`,
      correctionTip: `Yeni Soru (${input.config.cefrLevel}): ${nextPrompt.questionEn}`,
      correctSentenceEn: trimmed,
      evaluationStatus: 'correct',
      highlightedErrors: [],
      mood: 'speaking',
      effectiveProfanityLevel: effectiveProfanity,
      speechSegments: buildSpeechSegments(input.config, {
        enMain: enSpice.praise,
        trMain: trSpice.praise,
        nextEn: nextPrompt.questionEn,
        nextTr: nextPrompt.questionTr,
      }),
      nextStepIndex,
      shouldAdvanceStep: true,
    };
  }
}

export const defaultTeacherEngine = new DemoTeacherEngine();

export type TeacherProviderMode = 'demo' | 'gemini' | 'groq';

export interface ApiTeacherEvaluationResult {
  mode: TeacherProviderMode;
  output: TeacherEvaluationOutput;
}

export class ApiTeacherEngine implements TeacherEngine {
  readonly id = 'api-teacher-v0.3';
  private lastMode: TeacherProviderMode = 'demo';

  getLastMode(): TeacherProviderMode {
    return this.lastMode;
  }

  getEffectiveProfanity(requested: ProfanityLevel, adultMode: boolean): ProfanityLevel {
    return defaultTeacherEngine.getEffectiveProfanity(requested, adultMode);
  }

  async evaluateTurn(input: TeacherEvaluationInput): Promise<TeacherEvaluationOutput> {
    const res = await this.evaluateTurnWithMode(input);
    return res.output;
  }

  async evaluateTurnWithMode(
    input: TeacherEvaluationInput
  ): Promise<ApiTeacherEvaluationResult> {
    try {
      if (typeof fetch !== 'function') {
        this.lastMode = 'demo';
        return { mode: 'demo', output: await defaultTeacherEngine.evaluateTurn(input) };
      }

      const response = await fetch('/api/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        this.lastMode = 'demo';
        return { mode: 'demo', output: await defaultTeacherEngine.evaluateTurn(input) };
      }

      const data = (await response.json()) as {
        mode?: TeacherProviderMode;
        result?: TeacherEvaluationOutput;
      };

      if (!data || !data.result || typeof data.result.englishReply !== 'string') {
        this.lastMode = 'demo';
        return { mode: 'demo', output: await defaultTeacherEngine.evaluateTurn(input) };
      }

      const mode: TeacherProviderMode =
        data.mode === 'gemini' || data.mode === 'groq' ? data.mode : 'demo';
      this.lastMode = mode;
      return { mode, output: data.result };
    } catch {
      this.lastMode = 'demo';
      return { mode: 'demo', output: await defaultTeacherEngine.evaluateTurn(input) };
    }
  }
}

export const defaultApiTeacherEngine = new ApiTeacherEngine();
