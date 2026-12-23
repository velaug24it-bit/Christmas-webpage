export type OrnamentColor = 'gold' | 'red' | 'pine' | 'silver' | 'ice';

export type OrnamentShape = 'bauble' | 'star' | 'bell' | 'heart' | 'snowflake';

export interface Wish {
  id: string;
  name: string;
  wish: string;
  color: OrnamentColor;
  shape: OrnamentShape;
  uid: string;
  createdAt: number;
}

export interface CreateWishInput {
  name: string;
  wish: string;
  color: OrnamentColor;
  shape: OrnamentShape;
}

export type VillageAudience = 'college' | 'friends-family' | 'business';

export interface GreetingCardData {
  to: string;
  from: string;
  message: string;
  theme: 'starlight' | 'crimson' | 'pine';
  stamp: 'tree' | 'santa' | 'star' | 'gift';
}

export type ActiveModal =
  | 'countdown'
  | 'wonder'
  | 'game'
  | 'card'
  | 'wish-form'
  | 'all-wishes'
  | 'admin'
  | null;
