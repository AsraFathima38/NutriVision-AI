import React, { useState } from 'react';
import { Trash2, Eye, Utensils, CalendarDays } from 'lucide-react';
import { SavedMealRecord } from '../types/nutrition';
import { formatReadableDateTime, getTodayDateKey } from '../utils/formatters';
import { DailySummaryCard } from './DailySummaryCard';

interface MealHistoryPanelProps {
  meals: SavedMealRecord[];
  onViewMeal: (meal: SavedMealRecord) => void;
  onDeleteMeal: (id: string) => void;
  onClearAllMeals: () => void;
  onGoToAnalyzer: () => void;
}

export const MealHistoryPanel: React.FC<MealHistoryPanelProps> = ({
  meals,
  onViewMeal,
  onDeleteMeal,
  onClearAllMeals,
  onGoToAnalyzer,
}) => {
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey);
  const [dailyCalorieTarget, setDailyCalorieTarget] = useState(2000);
  const [filterBySelectedDate, setFilterBySelectedDate] = useState(false);

  const visibleMeals = filterBySelectedDate
    ? meals.filter((m) => m.dateKey === selectedDate)
    : meals;

  return (
    <div className="nv-history-container">
      <DailySummaryCard
        meals={meals}
        selectedDate={selectedDate}
        onChangeDate={setSelectedDate}
        dailyCalorieTarget={dailyCalorieTarget}
        onChangeCalorieTarget={setDailyCalorieTarget}
      />

      <div className="nv-card">
        <div className="nv-card-header nv-history-header">
          <div>
            <h2>Saved Meal History</h2>
            <p>Stored locally in your browser via IndexedDB (`nutrivision-ai-db`)</p>
          </div>

          <div className="nv-history-toolbar">
            <label className="nv-checkbox-pill">
              <input
                type="checkbox"
                checked={filterBySelectedDate}
                onChange={(e) => setFilterBySelectedDate(e.target.checked)}
              />
              <span>Show only {selectedDate}</span>
            </label>

            {meals.length > 0 && (
              <button
                type="button"
                className="nv-btn nv-btn-ghost-danger nv-btn-sm"
                onClick={onClearAllMeals}
              >
                <Trash2 size={14} />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {visibleMeals.length === 0 ? (
          <div className="nv-empty-history">
            <Utensils size={34} />
            <h3>No saved meals {filterBySelectedDate ? `for ${selectedDate}` : 'yet'}</h3>
            <p>
              Analyze a food photo and click <strong>Save to Meal History</strong> to track
              portions and daily calories locally.
            </p>
            <button
              type="button"
              className="nv-btn nv-btn-primary"
              onClick={onGoToAnalyzer}
            >
              Analyze a Meal
            </button>
          </div>
        ) : (
          <div className="nv-meal-list">
            {visibleMeals.map((meal) => (
              <article key={meal.id} className="nv-meal-row">
                <div className="nv-meal-left">
                  {meal.imageThumbnailDataUrl ? (
                    <img
                      src={meal.imageThumbnailDataUrl}
                      alt={meal.foodName}
                      className="nv-meal-thumb"
                    />
                  ) : (
                    <div className="nv-meal-thumb nv-meal-thumb-placeholder">
                      <Utensils size={20} />
                    </div>
                  )}

                  <div className="nv-meal-info">
                    <strong>{meal.foodName}</strong>
                    <div className="nv-meal-meta">
                      <span>
                        <CalendarDays size={13} />
                        {formatReadableDateTime(meal.createdAt)}
                      </span>
                      <span>Portion: {meal.portionGrams} g</span>
                    </div>
                    {meal.nutritionAvailable && meal.nutrients ? (
                      <div className="nv-meal-macros">
                        <span className="nv-chip-green">
                          {meal.nutrients.calories} kcal
                        </span>
                        <span>P: {meal.nutrients.protein}g</span>
                        <span>C: {meal.nutrients.carbs}g</span>
                        <span>F: {meal.nutrients.fat}g</span>
                      </div>
                    ) : (
                      <span className="nv-chip-neutral">Nutrition data unavailable</span>
                    )}
                  </div>
                </div>

                <div className="nv-meal-actions">
                  <button
                    type="button"
                    className="nv-btn nv-btn-secondary nv-btn-sm"
                    onClick={() => onViewMeal(meal)}
                  >
                    <Eye size={14} />
                    <span>View Report</span>
                  </button>
                  <button
                    type="button"
                    className="nv-btn nv-btn-ghost-danger nv-btn-sm"
                    onClick={() => onDeleteMeal(meal.id)}
                    aria-label={`Delete ${meal.foodName}`}
                  >
                    <Trash2 size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
