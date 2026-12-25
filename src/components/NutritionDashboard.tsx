import React from 'react';
import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Sprout,
  Candy,
  BookmarkPlus,
  Check,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { NutritionCalculationResult } from '../types/nutrition';
import { NutritionCharts } from './NutritionCharts';

interface NutritionDashboardProps {
  imageObjectUrl: string | null;
  report: NutritionCalculationResult;
  confidence: number | null;
  isSaved: boolean;
  onSaveMeal: () => void;
}

export const NutritionDashboard: React.FC<NutritionDashboardProps> = ({
  imageObjectUrl,
  report,
  confidence,
  isSaved,
  onSaveMeal,
}) => {
  return (
    <section className="nv-dashboard" aria-label="Nutrition Analysis Results">
      {/* Header Summary Banner */}
      <div className="nv-card nv-dash-hero">
        <div className="nv-dash-identity">
          {imageObjectUrl && (
            <img
              src={imageObjectUrl}
              alt={report.foodName}
              className="nv-dash-thumb"
            />
          )}
          <div>
            <div className="nv-dash-tags">
              <span className="nv-chip-green">{report.category}</span>
              <span className="nv-chip-neutral">{report.portionGrams} g portion</span>
              {confidence !== null && (
                <span className="nv-chip-neutral">
                  Model confidence: {(confidence * 100).toFixed(1)}%
                </span>
              )}
            </div>
            <h2>{report.foodName}</h2>
            <p className="nv-source-note">{report.sourceNote}</p>
          </div>
        </div>

        <div className="nv-dash-actions">
          <button
            type="button"
            className={`nv-btn ${isSaved ? 'nv-btn-secondary' : 'nv-btn-primary'}`}
            onClick={onSaveMeal}
            disabled={isSaved}
          >
            {isSaved ? (
              <>
                <Check size={17} />
                <span>Saved to Meal History</span>
              </>
            ) : (
              <>
                <BookmarkPlus size={17} />
                <span>Save to Meal History</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Graceful Missing Nutrition Data Handling */}
      {!report.available || !report.totals ? (
        <div className="nv-card nv-unavailable-card" role="status">
          <AlertCircle size={32} className="nv-icon-amber" />
          <div>
            <h3>Nutritional Data Unavailable</h3>
            <p>
              <strong>{report.foodName}</strong> is not present in the local Food-101 USDA
              reference dataset. Rather than inventing or guessing nutritional figures, NutriVision
              AI reports this dish as unavailable. You can select one of the 101 supported
              categories above or save this meal entry without numeric calorie estimates.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Primary KPI Cards */}
          <div className="nv-kpi-grid">
            <div className="nv-kpi-card nv-kpi-calories">
              <div className="nv-kpi-icon">
                <Flame size={20} />
              </div>
              <div>
                <span className="nv-kpi-label">Total Energy</span>
                <strong className="nv-kpi-value">{report.totals.calories} kcal</strong>
                <small>{report.per100g?.calories} kcal per 100 g</small>
              </div>
            </div>

            <div className="nv-kpi-card">
              <div className="nv-kpi-icon nv-bg-emerald">
                <Beef size={20} />
              </div>
              <div>
                <span className="nv-kpi-label">Protein</span>
                <strong className="nv-kpi-value">{report.totals.protein} g</strong>
                <small>
                  {report.macroCalories?.proteinKcal} kcal ({report.macroPercentages?.proteinPct}%)
                </small>
              </div>
            </div>

            <div className="nv-kpi-card">
              <div className="nv-kpi-icon nv-bg-sky">
                <Wheat size={20} />
              </div>
              <div>
                <span className="nv-kpi-label">Carbohydrates</span>
                <strong className="nv-kpi-value">{report.totals.carbs} g</strong>
                <small>
                  {report.macroCalories?.carbsKcal} kcal ({report.macroPercentages?.carbsPct}%)
                </small>
              </div>
            </div>

            <div className="nv-kpi-card">
              <div className="nv-kpi-icon nv-bg-amber">
                <Droplets size={20} />
              </div>
              <div>
                <span className="nv-kpi-label">Total Fat</span>
                <strong className="nv-kpi-value">{report.totals.fat} g</strong>
                <small>
                  {report.macroCalories?.fatKcal} kcal ({report.macroPercentages?.fatPct}%)
                </small>
              </div>
            </div>
          </div>

          {/* Fibre & Sugar Secondary Cards */}
          <div className="nv-micro-grid">
            <div className="nv-card nv-micro-card">
              <div className="nv-micro-header">
                <span className="nv-micro-icon nv-bg-emerald">
                  <Sprout size={18} />
                </span>
                <div>
                  <h3>Dietary Fibre</h3>
                  <p>Digestive &amp; satiety support</p>
                </div>
                <strong className="nv-micro-val">{report.totals.fibre} g</strong>
              </div>
              <div className="nv-micro-footer">
                <span>Per 100 g: {report.per100g?.fibre} g</span>
                <span>~{Math.round((report.totals.fibre / 28) * 100)}% of 28 g daily target</span>
              </div>
            </div>

            <div className="nv-card nv-micro-card">
              <div className="nv-micro-header">
                <span className="nv-micro-icon nv-bg-rose">
                  <Candy size={18} />
                </span>
                <div>
                  <h3>Total Sugars</h3>
                  <p>Naturally occurring &amp; added</p>
                </div>
                <strong className="nv-micro-val">{report.totals.sugar} g</strong>
              </div>
              <div className="nv-micro-footer">
                <span>Per 100 g: {report.per100g?.sugar} g</span>
                <span>~{Math.round((report.totals.sugar / 50) * 100)}% of 50 g daily cap</span>
              </div>
            </div>
          </div>

          {/* Interactive Charts */}
          <NutritionCharts report={report} />

          {/* Detailed Nutrition Summary Table */}
          <div className="nv-card nv-summary-card">
            <div className="nv-card-header">
              <div className="nv-summary-title">
                <FileText size={18} className="nv-icon-green" />
                <div>
                  <h3>Detailed Nutrition Summary</h3>
                  <p>Scaled linearly from local per-100g reference values</p>
                </div>
              </div>
            </div>

            <div className="nv-table-wrap">
              <table className="nv-nutrition-table">
                <thead>
                  <tr>
                    <th>Nutrient</th>
                    <th>Per 100 g</th>
                    <th>Confirmed Portion ({report.portionGrams} g)</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Energy (Calories)</td>
                    <td>{report.per100g?.calories} kcal</td>
                    <td><strong>{report.totals.calories} kcal</strong></td>
                    <td>{Math.round((report.totals.calories / 2000) * 100)}% of 2,000 kcal reference</td>
                  </tr>
                  <tr>
                    <td>Protein</td>
                    <td>{report.per100g?.protein} g</td>
                    <td><strong>{report.totals.protein} g</strong></td>
                    <td>{report.macroCalories?.proteinKcal} kcal (4 kcal/g)</td>
                  </tr>
                  <tr>
                    <td>Carbohydrates</td>
                    <td>{report.per100g?.carbs} g</td>
                    <td><strong>{report.totals.carbs} g</strong></td>
                    <td>{report.macroCalories?.carbsKcal} kcal (4 kcal/g)</td>
                  </tr>
                  <tr>
                    <td>Total Fat</td>
                    <td>{report.per100g?.fat} g</td>
                    <td><strong>{report.totals.fat} g</strong></td>
                    <td>{report.macroCalories?.fatKcal} kcal (9 kcal/g)</td>
                  </tr>
                  <tr>
                    <td>Dietary Fibre</td>
                    <td>{report.per100g?.fibre} g</td>
                    <td><strong>{report.totals.fibre} g</strong></td>
                    <td>Subset of total carbohydrates</td>
                  </tr>
                  <tr>
                    <td>Total Sugars</td>
                    <td>{report.per100g?.sugar} g</td>
                    <td><strong>{report.totals.sugar} g</strong></td>
                    <td>Subset of total carbohydrates</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
};
