export interface ProduceItem {
  id: string;
  name: string;
  category: 'fruit' | 'vegetable' | 'herb';
  months: number[]; // 1 = January, 12 = December
  description: string;
}

export const SEASONAL_PRODUCE: ProduceItem[] = [
  {
    id: '1',
    name: 'Strawberries',
    category: 'fruit',
    months: [5, 6, 7], // May, June, July
    description: 'Sweet and juicy, best picked during early summer.'
  },
  {
    id: '2',
    name: 'Apples',
    category: 'fruit',
    months: [9, 10, 11], // September, October, November
    description: 'Crisp and harvest-ready in the autumn.'
  },
  {
    id: '3',
    name: 'Asparagus',
    category: 'vegetable',
    months: [3, 4, 5], // March, April, May
    description: 'Tender spring spears.'
  },
  {
    id: '4',
    name: 'Pumpkin',
    category: 'vegetable',
    months: [10, 11], // October, November
    description: 'Perfect for autumn soups and baking.'
  }
];
