import { SubscriptionPlan, SubscriptionTier } from '@/types';

export interface BillingProvider {
  readonly id: string;
  getPlans(): SubscriptionPlan[];
  getCurrentTier(): SubscriptionTier;
  isCheckoutEnabled(): boolean;
}

export class StubBillingProvider implements BillingProvider {
  readonly id = 'stub-billing-v0.2';

  getPlans(): SubscriptionPlan[] {
    return [
      {
        id: 'free',
        name: 'Demo (v0.2)',
        priceMonthlyUsd: 0,
        features: [
          'Türkçe, Karma & İngilizce modları',
          'A1–C2 seviye seçimi',
          '6 robot duygu durumu',
        ],
        comingSoon: false,
      },
      {
        id: 'pro',
        name: 'Pro Suffering',
        priceMonthlyUsd: 12,
        features: ['Sınırsız gerçek zamanlı sesli AI', 'Kişisel telaffuz analizi', 'İlerleme kaydı'],
        comingSoon: true,
      },
      {
        id: 'unhinged',
        name: 'Unhinged VIP',
        priceMonthlyUsd: 24,
        features: ['Özel ses klonları', 'Sınırsız 18+ senaryolar', 'Öncelikli düşük gecikme'],
        comingSoon: true,
      },
    ];
  }

  getCurrentTier(): SubscriptionTier {
    return 'free';
  }

  isCheckoutEnabled(): boolean {
    return false;
  }
}

export const defaultBillingProvider = new StubBillingProvider();
