export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface PropertyEvaluation {
  id: string;
  province: string;
  area: string;
  squareMeters: number;
  floorLevel: string;
  direction: string;
  finishingClass: string;
  titleDeed: string;
  hasSolarSystem: boolean;
  hasGarage: boolean;
  estimatedPriceSYP: string;
  estimatedPriceUSD: string;
  timestamp: Date;
}

export interface Contract {
  id: string;
  contractType: 'sale' | 'rent';
  firstParty: string;
  secondParty: string;
  propertyDetails: string;
  price: string;
  content: string;
  timestamp: Date;
}

export interface QuickAction {
  id: string;
  label: string;
  prompt: string;
}