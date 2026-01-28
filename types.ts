
export interface BusinessAnalysis {
  id: string;
  timestamp: number;
  title: string;
  summary: string;
  strategy: StrategySection;
  legal: LegalSection;
  market: MarketSection;
  financial: FinancialSection;
  strategicScore: number;
  marketSentiment: 'Bullish' | 'Neutral' | 'Bearish';
  imageUrl?: string;
}

export interface StrategySection {
  coreConcept: string;
  competitiveAdvantage: string;
  growthRoadmap: string[];
}

export interface LegalSection {
  framework: string;
  complianceRequirements: string[];
  riskMitigation: string;
}

export interface MarketSection {
  targetAudience: string;
  marketTrends: string[];
  competitorAnalysis: string;
}

export interface FinancialSection {
  revenueStreams: string[];
  initialInvestment: string;
  profitabilityTimeline: string;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  ANALYZE = 'ANALYZE',
  HISTORY = 'HISTORY',
  DETAIL = 'DETAIL',
  SETTINGS = 'SETTINGS',
  CAMERA = 'CAMERA'
}

export interface UsageLimit {
  count: number;
  imageCount: number;
  date: string;
}
