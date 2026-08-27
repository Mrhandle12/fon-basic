export type FundCategory =
  | 'Hisse Senedi'
  | 'Değişken'
  | 'Borçlanma'
  | 'Para Piyasası'
  | 'Altın';

export type ReturnPeriod = 'dailyReturn' | 'weeklyReturn' | 'monthlyReturn';

export interface Fund {
  code: string;
  name: string;
  company: string;
  category: FundCategory;
  price: number;
  dailyReturn: number;
  weeklyReturn: number;
  monthlyReturn: number;
  yearlyReturn: number;
  assets: number;
  investors: number;
  risk: number;
  color: string;
  sparkline: number[];
  updatedAt: number;
}

export interface PortfolioPosition {
  code: string;
  units: number;
  averageCost: number;
}

export interface PriceAlertRule {
  id: number;
  code: string;
  fundName: string;
  targetPrice: number;
  direction: 'above' | 'below';
  active: boolean;
  triggered: boolean;
  createdAt: number;
}

export interface NotificationEvent {
  id: number;
  title: string;
  message: string;
  createdAt: number;
  kind: 'system' | 'price' | 'market';
}
