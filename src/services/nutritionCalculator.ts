import { getFoodNutritionEntry } from '../data/food101Nutrition';
import { formatFoodLabel } from '../data/food101Classes';
import { NutrientValues, NutritionCalculationResult } from '../types/nutrition';

const round1 = (val: number): number => Math.round(val * 10) / 10;

export function scaleNutrients(per100g: NutrientValues, portionGrams: number): NutrientValues {
  const factor = Math.max(0, portionGrams) / 100;
  return {
    calories: Math.round(per100g.calories * factor),
    protein: round1(per100g.protein * factor),
    carbs: round1(per100g.carbs * factor),
    fat: round1(per100g.fat * factor),
    fibre: round1(per100g.fibre * factor),
    sugar: round1(per100g.sugar * factor),
  };
}

/**
 * Computes scaled nutrition from the local dataset.
 * Never fabricates numbers: if a food category or custom dish is absent from
 * the local dataset, returns `available: false` so the UI reports it transparently.
 */
export function calculateFoodNutrition(
  foodIdentifier: string,
  portionGrams: number
): NutritionCalculationResult {
  const safeGrams = Math.max(1, Math.min(2500, Math.round(portionGrams)));
  const entry = getFoodNutritionEntry(foodIdentifier);

  if (!entry) {
    return {
      available: false,
      foodId: foodIdentifier.trim().toLowerCase().replace(/\s+/g, '_'),
      foodName: formatFoodLabel(foodIdentifier.trim()) || 'Unknown Food',
      portionGrams: safeGrams,
      category: 'Unlisted / Custom',
      totals: null,
      per100g: null,
      macroCalories: null,
      macroPercentages: null,
      sourceNote:
        'Nutritional data is unavailable in the local Food-101 reference dataset for this item.',
    };
  }

  const totals = scaleNutrients(entry.per100g, safeGrams);
  const proteinKcal = Math.round(totals.protein * 4);
  const carbsKcal = Math.round(totals.carbs * 4);
  const fatKcal = Math.round(totals.fat * 9);
  const totalMacroKcal = proteinKcal + carbsKcal + fatKcal;

  const macroPercentages =
    totalMacroKcal > 0
      ? {
          proteinPct: Math.round((proteinKcal / totalMacroKcal) * 100),
          carbsPct: Math.round((carbsKcal / totalMacroKcal) * 100),
          fatPct: Math.max(
            0,
            100 -
              Math.round((proteinKcal / totalMacroKcal) * 100) -
              Math.round((carbsKcal / totalMacroKcal) * 100)
          ),
        }
      : { proteinPct: 0, carbsPct: 0, fatPct: 0 };

  return {
    available: true,
    foodId: entry.id,
    foodName: entry.name,
    portionGrams: safeGrams,
    category: entry.category,
    totals,
    per100g: entry.per100g,
    macroCalories: {
      proteinKcal,
      carbsKcal,
      fatKcal,
    },
    macroPercentages,
    sourceNote: entry.sourceNote,
  };
}
