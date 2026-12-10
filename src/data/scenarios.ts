import { CefrLevel, DemoScenario, SpeechLanguageMode } from '@/types';

export const CEFR_LEVELS: { value: CefrLevel; label: string; descTr: string }[] = [
  { value: 'A1', label: 'A1', descTr: 'Başlangıç — Türkçe destekli temel kalıplar' },
  { value: 'A2', label: 'A2', descTr: 'Temel — Türkçe destekli günlük konuşma' },
  { value: 'B1', label: 'B1', descTr: 'Orta — İngilizce ağırlıklı akıcı pratik' },
  { value: 'B2', label: 'B2', descTr: 'Orta Üstü — İngilizce ağırlıklı tartışma' },
  { value: 'C1', label: 'C1', descTr: 'İleri — İleri düzey İngilizce nüans' },
  { value: 'C2', label: 'C2', descTr: 'Usta — Tam ileri düzey İngilizce' },
];

export const SPEECH_LANGUAGE_MODES: {
  value: SpeechLanguageMode;
  label: string;
  descTr: string;
}[] = [
  { value: 'tr', label: 'Türkçe', descTr: 'Robot ağırlıklı Türkçe konuşur' },
  { value: 'mixed', label: 'Karma', descTr: 'TR & EN otomatik ses geçişi' },
  { value: 'en', label: 'İngilizce', descTr: 'Robot İngilizce konuşur' },
];

export const PROFANITY_LABELS: Record<number, { titleTr: string; descTr: string; badge: string }> = {
  0: { titleTr: 'Tertemiz', descTr: 'Sıfır küfür, sadece sert disiplin', badge: 'PG' },
  1: { titleTr: 'İğneleyici', descTr: 'Alaycı ve sabırsız çıkışlar', badge: 'LVL 1' },
  2: { titleTr: 'Ters', descTr: 'Sert sokak jargonu', badge: 'LVL 2' },
  3: { titleTr: 'Ağzı Bozuk (18+)', descTr: 'Yetişkinlere özel argo ve küfür', badge: '18+' },
  4: { titleTr: 'Öfkeli (18+)', descTr: 'Acımasız eleştiri ve ağır argo', badge: '18+' },
  5: { titleTr: 'Cinnet (18+)', descTr: 'Filtresiz, tam gaz cehennem modu', badge: 'MAX' },
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'coffee-order',
    title: 'Ordering Coffee Under Pressure',
    titleTr: 'Baskı Altında Kahve Siparişi',
    cefrLevel: 'A1',
    openerEn:
      'Alright, wake up! Pretend I am a grumpy New York barista. Order a coffee in English.',
    openerTr:
      'Tamam, uyan artık! Huysuz bir New York baristası olduğumu varsay. İngilizce bir kahve sipariş et.',
    openerKeywords: [
      'coffee',
      'americano',
      'latte',
      'espresso',
      'cappuccino',
      'mocha',
      'tea',
      'iced',
      'hot',
      'cup',
      'order',
      'get',
      'have',
      'like',
    ],
    openerSampleCorrectEn: 'Hi, could I get a large iced Americano with oat milk, please?',
    steps: [
      {
        questionEn: 'What size do you want, and hot or iced?',
        questionTr: 'Hangi boy istersin, sıcak mı buzlu mu?',
        expectedKeywords: ['small', 'medium', 'large', 'tall', 'grande', 'hot', 'iced', 'cold'],
        sampleCorrectEn: 'I would like a large iced coffee, please.',
      },
      {
        questionEn: 'Do you want regular milk, oat milk, or black?',
        questionTr: 'Normal süt mü, yulaf sütü mü yoksa sade mi?',
        expectedKeywords: ['milk', 'oat', 'almond', 'soy', 'regular', 'black', 'cream', 'sugar'],
        sampleCorrectEn: 'Could I have it with oat milk, please?',
      },
      {
        questionEn: 'Anything to eat with that, like a croissant?',
        questionTr: 'Yanında kruvasan gibi yiyecek bir şey ister misin?',
        expectedKeywords: ['croissant', 'muffin', 'sandwich', 'cake', 'cookie', 'eat', 'nothing', 'no', 'just', 'yes'],
        sampleCorrectEn: 'Yes, I will also take a fresh croissant, please.',
      },
      {
        questionEn: 'For here or to go? And how are you paying?',
        questionTr: 'Burada mı içeceksin paket mi? Nasıl ödeyeceksin?',
        expectedKeywords: ['here', 'go', 'takeaway', 'card', 'cash', 'pay', 'apple'],
        sampleCorrectEn: 'To go, please, and I will pay by card.',
      },
    ],
    sampleReplies: [
      {
        id: 'coffee-good',
        label: 'Düzgün Sipariş',
        englishText: 'Hi, could I get a large iced Americano with oat milk, please?',
        quality: 'good',
      },
      {
        id: 'coffee-sloppy',
        label: 'Bozuk Gramer',
        englishText: 'I want coffee big cold milk please give me.',
        quality: 'sloppy',
      },
      {
        id: 'coffee-offtopic',
        label: 'Alakasız Cevap',
        englishText: 'The weather is very sunny outside today.',
        quality: 'off_topic',
      },
      {
        id: 'coffee-turkish',
        label: 'Türkçe Destek İste',
        englishText: 'Büyük boy soğuk yulaf sütlü kahve nasıl söylenir?',
        quality: 'turkish_assist',
      },
    ],
  },
  {
    id: 'job-interview',
    title: 'Brutal Job Interview',
    titleTr: 'Acımasız İş Görüşmesi',
    cefrLevel: 'B1',
    openerEn:
      'Sit down. You are ten minutes late for this interview. Why on earth should I hire you?',
    openerTr:
      'Otur. Mülakata on dakika geç kaldın. Seni neden işe alayım ki?',
    openerKeywords: [
      'hire',
      'experience',
      'solve',
      'problems',
      'work',
      'team',
      'skills',
      'apologize',
      'sorry',
      'delay',
      'ownership',
      'results',
      'fast',
    ],
    openerSampleCorrectEn:
      'I apologize for the delay. I solve complex problems fast and take full ownership of my work.',
    steps: [
      {
        questionEn: 'Tell me about a tough problem you solved at your last job.',
        questionTr: 'Son işinde çözdüğün zor bir problemden bahset.',
        expectedKeywords: ['problem', 'solved', 'fixed', 'project', 'team', 'bug', 'issue', 'system', 'client', 'last'],
        sampleCorrectEn: 'At my last job, I solved a critical deployment bottleneck for our team.',
      },
      {
        questionEn: 'What is your biggest weakness, and do not give me a fake answer.',
        questionTr: 'En büyük zayıflığın ne? Klişe cevap verme.',
        expectedKeywords: ['weakness', 'improve', 'working', 'sometimes', 'detail', 'delegating', 'patience', 'time'],
        sampleCorrectEn: 'My biggest weakness is over-polishing details, so I now set strict timeboxes.',
      },
      {
        questionEn: 'How do you handle tight deadlines when everything catches fire?',
        questionTr: 'Her şey yanarken sıkı teslim tarihlerini nasıl yönetirsin?',
        expectedKeywords: ['deadline', 'deadlines', 'prioritize', 'calm', 'pressure', 'focus', 'plan', 'deliver'],
        sampleCorrectEn: 'Under tight deadlines, I prioritize critical tasks and communicate early.',
      },
      {
        questionEn: 'Where do you see yourself in three years if we hire you?',
        questionTr: 'Seni işe alırsak üç yıl içinde kendini nerede görüyorsun?',
        expectedKeywords: ['years', 'lead', 'senior', 'grow', 'company', 'impact', 'mentor', 'team'],
        sampleCorrectEn: 'In three years, I see myself leading high-impact projects and mentoring juniors.',
      },
    ],
    sampleReplies: [
      {
        id: 'job-good',
        label: 'Kendinden Emin',
        englishText:
          'I apologize for the delay. I solve complex problems fast and I take full ownership of my work.',
        quality: 'good',
      },
      {
        id: 'job-sloppy',
        label: 'Eksik Zaman Kipi',
        englishText: 'Sorry I am late. I work very hard yesterday and I good at computer.',
        quality: 'sloppy',
      },
      {
        id: 'job-offtopic',
        label: 'Alakasız Cevap',
        englishText: 'My favorite food is pizza with extra cheese.',
        quality: 'off_topic',
      },
      {
        id: 'job-turkish',
        label: 'Türkçe Yardım Al',
        englishText: 'Stres altında hızlı çalışırım demek istiyorum ama tam kuramadım.',
        quality: 'turkish_assist',
      },
    ],
  },
  {
    id: 'salary-negotiation',
    title: 'Executive Salary Negotiation',
    titleTr: 'Üst Düzey Maaş Pazarlığı',
    cefrLevel: 'C1',
    openerEn:
      'Your performance metrics are solid, yet your compensation demand is absurd. Defend your number.',
    openerTr:
      'Performans metriklerin fena değil ama maaş talebin iddialı. İstediğin rakamı savun.',
    openerKeywords: [
      'revenue',
      'growth',
      'market',
      'value',
      'proposal',
      'compensation',
      'salary',
      'impact',
      'benchmark',
      'results',
      'spearheaded',
      'delivered',
      'reflects',
    ],
    openerSampleCorrectEn:
      'Given the revenue growth I spearheaded last quarter, my proposal reflects market value, not entitlement.',
    steps: [
      {
        questionEn: 'Which measurable revenue impact justifies a twenty percent raise?',
        questionTr: 'Yüzde yirmilik zammı haklı çıkaran ölçülebilir gelir etkin hangisi?',
        expectedKeywords: ['revenue', 'percent', 'growth', 'million', 'saved', 'margin', 'retention', 'conversion', 'quarter'],
        sampleCorrectEn:
          'I increased enterprise retention by eighteen percent and expanded annual recurring revenue.',
      },
      {
        questionEn: 'If we cap base salary, what equity or bonus structure would you counter with?',
        questionTr: 'Taban maaşı sınırlarsak nasıl bir hisse veya prim yapısıyla karşı teklif verirsin?',
        expectedKeywords: ['equity', 'bonus', 'stock', 'options', 'performance', 'vesting', 'structure', 'package'],
        sampleCorrectEn:
          'I would counter with performance-linked equity grants and a quarterly revenue bonus.',
      },
      {
        questionEn: 'Why should we invest that budget in you rather than hiring two juniors?',
        questionTr: 'Bu bütçeyi iki junior almak yerine neden sana yatıralım?',
        expectedKeywords: ['senior', 'leadership', 'architecture', 'autonomy', 'onboarding', 'velocity', 'multiplier', 'risk'],
        sampleCorrectEn:
          'Because my technical leadership multiplies team velocity without requiring months of onboarding.',
      },
      {
        questionEn: 'Summarize your final terms in one decisive executive statement.',
        questionTr: 'Son şartlarını tek bir net yönetici cümlesiyle özetle.',
        expectedKeywords: ['agree', 'terms', 'package', 'base', 'equity', 'commit', 'deliver', 'benchmark'],
        sampleCorrectEn:
          'Align my base to the market benchmark with performance equity, and I will sign today.',
      },
    ],
    sampleReplies: [
      {
        id: 'sal-good',
        label: 'Stratejik Savunma',
        englishText:
          'Given the revenue growth I spearheaded last quarter, my proposal reflects market value, not entitlement.',
        quality: 'good',
      },
      {
        id: 'sal-sloppy',
        label: 'Düşük Seviye / Zayıf',
        englishText: 'I think I deserve more money because everything is very expensive now.',
        quality: 'sloppy',
      },
      {
        id: 'sal-offtopic',
        label: 'Alakasız Cevap',
        englishText: 'I bought a new blue jacket at the mall yesterday.',
        quality: 'off_topic',
      },
      {
        id: 'sal-turkish',
        label: 'Türkçe İfade Sor',
        englishText: 'Piyasa ortalamasının altında kalıyor bunu kibar ama sert nasıl söylerim?',
        quality: 'turkish_assist',
      },
    ],
  },
];
