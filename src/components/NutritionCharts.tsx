import React, { useState } from 'react';
import { NutritionCalculationResult } from '../types/nutrition';

interface NutritionChartsProps {
  report: NutritionCalculationResult;
}

export const NutritionCharts: React.FC<NutritionChartsProps> = ({ report }) => {
  const [hoveredMacro, setHoveredMacro] = useState<'protein' | 'carbs' | 'fat' | null>(null);
  const [chartMode, setChartMode] = useState<'kcal' | 'grams'>('kcal');

  if (!report.available || !report.totals || !report.macroCalories || !report.macroPercentages) {
    return null;
  }

  const { totals, macroCalories, macroPercentages } = report;

  const macroData = [
    {
      key: 'protein' as const,
      label: 'Protein',
      grams: totals.protein,
      kcal: macroCalories.proteinKcal,
      pct: macroPercentages.proteinPct,
      color: '#16A34A',
      lightBg: '#DCFCE7',
    },
    {
      key: 'carbs' as const,
      label: 'Carbohydrates',
      grams: totals.carbs,
      kcal: macroCalories.carbsKcal,
      pct: macroPercentages.carbsPct,
      color: '#0EA5E9',
      lightBg: '#E0F2FE',
    },
    {
      key: 'fat' as const,
      label: 'Fat',
      grams: totals.fat,
      kcal: macroCalories.fatKcal,
      pct: macroPercentages.fatPct,
      color: '#F59E0B',
      lightBg: '#FEF3C7',
    },
  ];

  // Donut geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const totalGramsMacros = Math.max(0.1, totals.protein + totals.carbs + totals.fat);

  let cumulativeOffset = 0;
  const segments = macroData.map((item) => {
    const fraction =
      chartMode === 'kcal'
        ? item.pct / 100
        : item.grams / totalGramsMacros;
    const dashLength = Math.max(0, fraction * circumference);
    const segment = {
      ...item,
      fractionPct: Math.round(fraction * 100),
      dashArray: `${dashLength} ${circumference - dashLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return segment;
  });

  const activeSegment = segments.find((s) => s.key === hoveredMacro) ?? null;

  // Nutrient comparison bars vs. reference 2,000 kcal daily value
  const dailyRefBars = [
    { label: 'Calories', value: totals.calories, unit: 'kcal', dv: 2000, color: '#16A34A' },
    { label: 'Protein', value: totals.protein, unit: 'g', dv: 50, color: '#15803D' },
    { label: 'Carbs', value: totals.carbs, unit: 'g', dv: 275, color: '#0EA5E9' },
    { label: 'Fat', value: totals.fat, unit: 'g', dv: 78, color: '#F59E0B' },
    { label: 'Fibre', value: totals.fibre, unit: 'g', dv: 28, color: '#10B981' },
    { label: 'Sugar', value: totals.sugar, unit: 'g', dv: 50, color: '#EF4444' },
  ];

  return (
    <div className="nv-charts-grid">
      {/* Interactive Macro Donut Chart */}
      <div className="nv-chart-card">
        <div className="nv-chart-header">
          <div>
            <h3>Macronutrient Split</h3>
            <p>Hover segments to inspect values</p>
          </div>
          <div className="nv-segmented" role="group" aria-label="Chart metric mode">
            <button
              type="button"
              className={chartMode === 'kcal' ? 'is-active' : ''}
              onClick={() => setChartMode('kcal')}
            >
              % Energy
            </button>
            <button
              type="button"
              className={chartMode === 'grams' ? 'is-active' : ''}
              onClick={() => setChartMode('grams')}
            >
              % Weight
            </button>
          </div>
        </div>

        <div className="nv-donut-layout">
          <div className="nv-donut-svg-wrap">
            <svg viewBox="0 0 150 150" className="nv-donut-svg" aria-label="Macronutrient Donut Chart">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="#ECFDF5"
                strokeWidth="20"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hoveredMacro === seg.key ? 24 : 20}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                  transform="rotate(-90 75 75)"
                  style={{
                    cursor: 'pointer',
                    transition: 'stroke-width 0.18s ease, opacity 0.18s ease',
                    opacity: hoveredMacro && hoveredMacro !== seg.key ? 0.5 : 1,
                  }}
                  onMouseEnter={() => setHoveredMacro(seg.key)}
                  onMouseLeave={() => setHoveredMacro(null)}
                />
              ))}
            </svg>
            <div className="nv-donut-center">
              {activeSegment ? (
                <>
                  <strong>{activeSegment.fractionPct}%</strong>
                  <span>{activeSegment.label}</span>
                  <small>
                    {activeSegment.grams}g · {activeSegment.kcal} kcal
                  </small>
                </>
              ) : (
                <>
                  <strong>{totals.calories}</strong>
                  <span>kcal</span>
                  <small>{report.portionGrams} g serving</small>
                </>
              )}
            </div>
          </div>

          <div className="nv-donut-legend">
            {segments.map((seg) => (
              <div
                key={seg.key}
                className={`nv-legend-item ${hoveredMacro === seg.key ? 'is-highlighted' : ''}`}
                onMouseEnter={() => setHoveredMacro(seg.key)}
                onMouseLeave={() => setHoveredMacro(null)}
              >
                <span className="nv-legend-dot" style={{ backgroundColor: seg.color }} />
                <div className="nv-legend-text">
                  <strong>{seg.label}</strong>
                  <small>
                    {seg.grams} g ({seg.kcal} kcal)
                  </small>
                </div>
                <span className="nv-legend-pct">{seg.fractionPct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Reference Bar Chart */}
      <div className="nv-chart-card">
        <div className="nv-chart-header">
          <div>
            <h3>% Daily Reference Intake</h3>
            <p>Based on a standard 2,000 kcal adult reference diet</p>
          </div>
        </div>

        <div className="nv-dv-bars">
          {dailyRefBars.map((bar) => {
            const pct = Math.round((bar.value / bar.dv) * 100);
            const clampedWidth = Math.min(100, Math.max(2, pct));
            return (
              <div key={bar.label} className="nv-dv-row">
                <div className="nv-dv-label-row">
                  <span>{bar.label}</span>
                  <span>
                    <strong>
                      {bar.value} {bar.unit}
                    </strong>{' '}
                    <small>({pct}% DV)</small>
                  </span>
                </div>
                <div className="nv-dv-track">
                  <div
                    className="nv-dv-fill"
                    style={{ width: `${clampedWidth}%`, backgroundColor: bar.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
