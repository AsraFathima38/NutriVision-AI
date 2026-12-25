import React from 'react';
import { Calendar, Flame, Target } from 'lucide-react';
import { SavedMealRecord } from '../types/nutrition';
import { formatNumber } from '../utils/formatters';

interface DailySummaryCardProps {
  meals: SavedMealRecord[];
  selectedDate: string;
  onChangeDate: (dateKey: string) => void;
  dailyCalorieTarget: number;
  onChangeCalorieTarget: (target: number) => void;
}

export const DailySummaryCard: React.FC<DailySummaryCardProps> = ({
  meals,
  selectedDate,
  onChangeDate,
  dailyCalorieTarget,
  onChangeCalorieTarget,
}) => {
  const mealsForDate = meals.filter((m) => m.dateKey === selectedDate);

  const totals = mealsForDate.reduce(
    (acc, meal) => {
      if (!meal.nutritionAvailable || !meal.nutrients) return acc;
      acc.calories += meal.nutrients.calories;
      acc.protein += meal.nutrients.protein;
      acc.carbs += meal.nutrients.carbs;
      acc.fat += meal.nutrients.fat;
      acc.fibre += meal.nutrients.fibre;
      acc.sugar += meal.nutrients.sugar;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, sugar: 0 }
  );

  const pctTarget =
    dailyCalorieTarget > 0
      ? Math.round((totals.calories / dailyCalorieTarget) * 100)
      : 0;

  return (
    <div className="nv-card nv-daily-summary">
      <div className="nv-daily-header">
        <div>
          <h2>Daily Nutrition Summary</h2>
          <p>
            {mealsForDate.length} {mealsForDate.length === 1 ? 'meal' : 'meals'} logged on{' '}
            <strong>{selectedDate}</strong>
          </p>
        </div>

        <div className="nv-daily-controls">
          <label className="nv-date-field">
            <Calendar size={15} />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => onChangeDate(e.target.value)}
            />
          </label>

          <label className="nv-target-field">
            <Target size={15} />
            <span>Goal:</span>
            <input
              type="number"
              min={800}
              max={6000}
              step={50}
              value={dailyCalorieTarget}
              onChange={(e) =>
                onChangeCalorieTarget(Math.max(800, Number(e.target.value) || 2000))
              }
            />
            <span>kcal</span>
          </label>
        </div>
      </div>

      <div className="nv-daily-calorie-bar">
        <div className="nv-daily-cal-top">
          <span className="nv-cal-badge">
            <Flame size={16} />
            <strong>{Math.round(totals.calories)} kcal</strong> consumed
          </span>
          <span>
            {pctTarget}% of {dailyCalorieTarget} kcal goal
          </span>
        </div>
        <div className="nv-progress-track nv-track-lg">
          <div
            className={`nv-progress-fill ${pctTarget > 105 ? 'is-over' : ''}`}
            style={{ width: `${Math.min(100, pctTarget)}%` }}
          />
        </div>
      </div>

      <div className="nv-daily-macro-strip">
        <div className="nv-daily-stat">
          <span>Protein</span>
          <strong>{formatNumber(totals.protein)} g</strong>
        </div>
        <div className="nv-daily-stat">
          <span>Carbs</span>
          <strong>{formatNumber(totals.carbs)} g</strong>
        </div>
        <div className="nv-daily-stat">
          <span>Fat</span>
          <strong>{formatNumber(totals.fat)} g</strong>
        </div>
        <div className="nv-daily-stat">
          <span>Fibre</span>
          <strong>{formatNumber(totals.fibre)} g</strong>
        </div>
        <div className="nv-daily-stat">
          <span>Sugar</span>
          <strong>{formatNumber(totals.sugar)} g</strong>
        </div>
      </div>
    </div>
  );
};
