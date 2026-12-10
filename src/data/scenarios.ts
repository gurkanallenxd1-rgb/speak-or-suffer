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
    steps: [
      {
        questionEn: 'What size do you want, and hot or iced?',
        questionTr: 'Hangi boy istersin, sıcak mı buzlu mu?',
      },
      {
        questionEn: 'Do you want regular milk, oat milk, or black?',
        questionTr: 'Normal süt mü, yulaf sütü mü yoksa sade mi?',
      },
      {
        questionEn: 'Anything to eat with that, like a croissant?',
        questionTr: 'Yanında kruvasan gibi yiyecek bir şey ister misin?',
      },
      {
        questionEn: 'For here or to go? And how are you paying?',
        questionTr: 'Burada mı içeceksin paket mi? Nasıl ödeyeceksin?',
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
    steps: [
      {
        questionEn: 'Tell me about a tough problem you solved at your last job.',
        questionTr: 'Son işinde çözdüğün zor bir problemden bahset.',
      },
      {
        questionEn: 'What is your biggest weakness, and do not give me a fake answer.',
        questionTr: 'En büyük zayıflığın ne? Klişe cevap verme.',
      },
      {
        questionEn: 'How do you handle tight deadlines when everything catches fire?',
        questionTr: 'Her şey yanarken sıkı teslim tarihlerini nasıl yönetirsin?',
      },
      {
        questionEn: 'Where do you see yourself in three years if we hire you?',
        questionTr: 'Seni işe alırsak üç yıl içinde kendini nerede görüyorsun?',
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
    steps: [
      {
        questionEn: 'Which measurable revenue impact justifies a twenty percent raise?',
        questionTr: 'Yüzde yirmilik zammı haklı çıkaran ölçülebilir gelir etkin hangisi?',
      },
      {
        questionEn: 'If we cap base salary, what equity or bonus structure would you counter with?',
        questionTr: 'Taban maaşı sınırlarsak nasıl bir hisse veya prim yapısıyla karşı teklif verirsin?',
      },
      {
        questionEn: 'Why should we invest that budget in you rather than hiring two juniors?',
        questionTr: 'Bu bütçeyi iki junior almak yerine neden sana yatıralım?',
      },
      {
        questionEn: 'Summarize your final terms in one decisive executive statement.',
        questionTr: 'Son şartlarını tek bir net yönetici cümlesiyle özetle.',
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
        label: 'Zayıf Argüman',
        englishText: 'I think I deserve more money because everything is very expensive now.',
        quality: 'sloppy',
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
