import React from 'react';
import { Scale, Info } from 'lucide-react';
import { getFoodNutritionEntry } from '../data/food101Nutrition';

interface PortionEstimatorProps {
  confirmedFoodId: string;
  portionGrams: number;
  onChangePortionGrams: (grams: number) => void;
}

const FALLBACK_PRESETS = [
  { label: 'Small', grams: 120 },
  { label: 'Standard', grams: 200 },
  { label: 'Large', grams: 300 },
  { label: 'Sharing', grams: 450 },
];

export const PortionEstimator: React.FC<PortionEstimatorProps> = ({
  confirmedFoodId,
  portionGrams,
  onChangePortionGrams,
}) => {
  const entry = getFoodNutritionEntry(confirmedFoodId);
  const presets = entry?.portionPresets ?? FALLBACK_PRESETS;

  const handleNumberInput = (val: string) => {
    const parsed = Number(val);
    if (!Number.isNaN(parsed)) {
      onChangePortionGrams(Math.max(10, Math.min(2000, Math.round(parsed))));
    }
  };

  return (
    <div className="nv-card">
      <div className="nv-card-header">
        <div>
          <h2>3. Portion Size Estimation</h2>
          <p>Select a typical serving or dial in your exact weight in grams</p>
        </div>
        <span className="nv-chip-green">
          <Scale size={14} />
          {portionGrams} g
        </span>
      </div>

      <div className="nv-preset-grid">
        {presets.map((preset) => {
          const active = portionGrams === preset.grams;
          return (
            <button
              key={preset.label}
              type="button"
              className={`nv-preset-btn ${active ? 'is-active' : ''}`}
              onClick={() => onChangePortionGrams(preset.grams)}
            >
              <strong>{preset.label}</strong>
              <span>{preset.grams} g</span>
            </button>
          );
        })}
      </div>

      <div className="nv-slider-row">
        <div className="nv-slider-wrap">
          <label htmlFor="portion-slider" className="nv-slider-label">
            Adjust quantity manually:
          </label>
          <input
            id="portion-slider"
            type="range"
            min={20}
            max={1000}
            step={5}
            value={Math.min(1000, portionGrams)}
            onChange={(e) => onChangePortionGrams(Number(e.target.value))}
            className="nv-range"
          />
          <div className="nv-range-ticks">
            <span>20 g</span>
            <span>250 g</span>
            <span>500 g</span>
            <span>750 g</span>
            <span>1000 g</span>
          </div>
        </div>

        <div className="nv-gram-input-box">
          <label htmlFor="portion-grams-input">Grams</label>
          <div className="nv-input-suffix">
            <input
              id="portion-grams-input"
              type="number"
              min={10}
              max={2000}
              value={portionGrams}
              onChange={(e) => handleNumberInput(e.target.value)}
            />
            <span>g</span>
          </div>
        </div>
      </div>

      <div className="nv-info-callout">
        <Info size={16} />
        <p>
          <strong>Approximate Estimate Notice:</strong> A single 2D photograph cannot measure
          food depth, hidden fats, or ingredient density, so image-based portion presets are
          approximate. Adjust the gram slider above or weigh your plate for higher precision.
        </p>
      </div>
    </div>
  );
};
