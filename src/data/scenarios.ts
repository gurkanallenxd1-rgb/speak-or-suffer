import { CefrLevel, DemoScenario } from '@/types';

export const CEFR_LEVELS: { value: CefrLevel; label: string; descTr: string }[] = [
  { value: 'A1', label: 'A1', descTr: 'Başlangıç — Temel kalıplar' },
  { value: 'A2', label: 'A2', descTr: 'Temel — Günlük konuşma' },
  { value: 'B1', label: 'B1', descTr: 'Orta — Akıcı pratik' },
  { value: 'B2', label: 'B2', descTr: 'Orta Üstü — Tartışma & deyim' },
  { value: 'C1', label: 'C1', descTr: 'İleri — Nüans & keskin dil' },
  { value: 'C2', label: 'C2', descTr: 'Usta — Ana dil seviyesi' },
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
      'Alright, wake up! Pretend I am a grumpy New York barista. Order a coffee in English. Do not bore me.',
    openerTr:
      'Tamam, uyan artık! Huysuz bir New York baristası olduğumu varsay. İngilizce bir kahve sipariş et. Beni uyutma.',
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
        id: 'coffee-terrible',
        label: 'Türkçe Karışık / Pes Etme',
        englishText: 'Uh... bir tane kahve istiyorum, I no speak English good.',
        quality: 'terrible',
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
        id: 'job-terrible',
        label: 'Saçmalama',
        englishText: 'Because I need money bro, traffic was crazy.',
        quality: 'terrible',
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
      'Performans metriklerin fena değil ama maaş talebin saçmalık. İstediğin rakamı savun.',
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
        id: 'sal-terrible',
        label: 'Panik',
        englishText: 'Okay never mind, give me whatever you want.',
        quality: 'terrible',
      },
    ],
  },
];
