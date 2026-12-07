import { SEASONAL_PRODUCE, ProduceItem } from '../data/seasonalData';

/**
 * Returns an array of produce items in season for a given month.
 * If no month is provided, it defaults to the current system month.
 */
export function getProduceInSeason(monthNumber?: number): ProduceItem[] {
  const currentMonth = monthNumber ?? new Date().getMonth() + 1; // getMonth() is 0-indexed (0 = Jan)

  return SEASONAL_PRODUCE.filter(item => item.months.includes(currentMonth));
}
