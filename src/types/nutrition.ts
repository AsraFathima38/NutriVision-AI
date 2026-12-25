export type FoodCategoryGroup =
  | 'Main Course'
  | 'Appetizer & Side'
  | 'Salad & Bowl'
  | 'Soup'
  | 'Sandwich & Burger'
  | 'Seafood'
  | 'Dessert & Pastry';

export interface NutrientValues {
  calories: number; // kcal
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fibre: number; // g
  sugar: number; // g
}

export interface PortionPreset {
  label: string;
  grams: number;
}

export interface FoodNutritionEntry {
  id: string; // Food-101 slug, e.g., "apple_pie"
  name: string;
  category: FoodCategoryGroup;
  defaultPortionGrams: number;
  portionPresets: PortionPreset[];
  per100g: NutrientValues;
  sourceNote: string;
}

export interface ModelPrediction {
  classId: string;
  displayName: string;
  confidence: number; // 0 to 1
  classIndex: number;
}

export interface InferenceResult {
  topPrediction: ModelPrediction;
  alternatives: ModelPrediction[]; // Top 3 alternative predictions
  isLowConfidence: boolean;
  inferenceTimeMs: number;
  modelId: string;
  modelDisplayName: string;
}

export type OnnxModelChoice =
  | 'auto-mobilenet'
  | 'swin-food101-q8'
  | 'custom-local';

export interface ModelLoadProgress {
  stage: 'idle' | 'downloading' | 'initializing' | 'ready' | 'error';
  message: string;
  percent: number | null;
  activeModelName: string | null;
}

export interface NutritionCalculationResult {
  available: boolean;
  foodId: string;
  foodName: string;
  portionGrams: number;
  category: FoodCategoryGroup | 'Unlisted / Custom';
  totals: NutrientValues | null;
  per100g: NutrientValues | null;
  macroCalories: {
    proteinKcal: number;
    carbsKcal: number;
    fatKcal: number;
  } | null;
  macroPercentages: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
  } | null;
  sourceNote: string;
}

export interface SavedMealRecord {
  id: string;
  createdAt: string; // ISO timestamp
  dateKey: string; // YYYY-MM-DD in local time
  foodId: string;
  foodName: string;
  portionGrams: number;
  confidence: number | null;
  wasManuallyConfirmed: boolean;
  nutritionAvailable: boolean;
  nutrients: NutrientValues | null;
  imageThumbnailDataUrl: string;
  modelUsed: string;
}
