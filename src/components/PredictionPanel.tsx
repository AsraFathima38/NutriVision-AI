import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Search,
  Clock,
  Cpu,
  Edit3,
} from 'lucide-react';
import { FOOD101_CLASSES, formatFoodLabel } from '../data/food101Classes';
import { InferenceResult } from '../types/nutrition';
import { formatConfidence } from '../utils/formatters';

interface PredictionPanelProps {
  inferenceResult: InferenceResult;
  confirmedFoodId: string;
  onSelectFoodCategory: (foodId: string, manualOverride: boolean) => void;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({
  inferenceResult,
  confirmedFoodId,
  onSelectFoodCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [showAllSelector, setShowAllSelector] = useState(
    inferenceResult.isLowConfidence
  );

  const candidates = useMemo(() => {
    return [inferenceResult.topPrediction, ...inferenceResult.alternatives];
  }, [inferenceResult]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FOOD101_CLASSES;
    return FOOD101_CLASSES.filter(
      (slug) =>
        slug.includes(q) || formatFoodLabel(slug).toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleApplyCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    onSelectFoodCategory(customInput.trim(), true);
  };

  return (
    <div className="nv-card">
      <div className="nv-card-header">
        <div>
          <h2>2. AI Food Recognition</h2>
          <p>
            Predicted across 101 Food-101 classes ·{' '}
            <span className="nv-inline-meta">
              <Clock size={12} /> {inferenceResult.inferenceTimeMs} ms
            </span>
          </p>
        </div>
        <span className="nv-chip-green">
          <Cpu size={13} />
          {inferenceResult.modelDisplayName.split('(')[0].trim()}
        </span>
      </div>

      {inferenceResult.isLowConfidence && (
        <div className="nv-alert nv-alert-warning" role="status">
          <AlertTriangle size={18} />
          <div>
            <strong>Low Model Confidence ({formatConfidence(inferenceResult.topPrediction.confidence)})</strong>
            <p>
              Visual ambiguity detected (e.g. mixed ingredients or angle). Please confirm the
              correct dish below before finalizing your nutrition report.
            </p>
          </div>
        </div>
      )}

      <div className="nv-prediction-list">
        {candidates.map((pred, idx) => {
          const isSelected = confirmedFoodId === pred.classId;
          const pct = Math.round(pred.confidence * 100);
          return (
            <button
              key={pred.classId}
              type="button"
              className={`nv-prediction-item ${isSelected ? 'is-selected' : ''} ${
                idx === 0 ? 'is-top' : ''
              }`}
              onClick={() => onSelectFoodCategory(pred.classId, idx !== 0)}
            >
              <div className="nv-prediction-main">
                <div className="nv-prediction-label-row">
                  <span className="nv-rank-badge">
                    {idx === 0 ? 'Top Prediction' : `Alt #${idx}`}
                  </span>
                  <strong>{pred.displayName}</strong>
                  {isSelected && (
                    <span className="nv-confirmed-tag">
                      <CheckCircle2 size={14} /> Confirmed
                    </span>
                  )}
                </div>
                <span className="nv-confidence-text">
                  {formatConfidence(pred.confidence)}
                </span>
              </div>

              <div className="nv-conf-bar-track">
                <div
                  className="nv-conf-bar-fill"
                  style={{ width: `${Math.max(2, pct)}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="nv-manual-confirm-toggle">
        <button
          type="button"
          className="nv-link-btn"
          onClick={() => setShowAllSelector((prev) => !prev)}
        >
          <Edit3 size={14} />
          <span>
            {showAllSelector
              ? 'Hide 101-category picker'
              : 'Wrong dish? Choose from all 101 Food-101 categories or enter custom'}
          </span>
        </button>
      </div>

      {showAllSelector && (
        <div className="nv-category-picker">
          <div className="nv-search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search Food-101 categories (e.g. ramen, samosa, sushi)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="nv-category-grid" role="listbox" aria-label="Food-101 categories">
            {filteredClasses.map((slug) => {
              const isSelected = confirmedFoodId === slug;
              return (
                <button
                  key={slug}
                  type="button"
                  className={`nv-cat-pill ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectFoodCategory(slug, true)}
                >
                  {formatFoodLabel(slug)}
                </button>
              );
            })}
            {filteredClasses.length === 0 && (
              <p className="nv-muted-small">No matching Food-101 categories found.</p>
            )}
          </div>

          <form className="nv-custom-food-form" onSubmit={handleApplyCustomFood}>
            <input
              type="text"
              placeholder="Or enter a custom dish not in Food-101..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
            />
            <button type="submit" className="nv-btn nv-btn-secondary nv-btn-sm">
              Use Custom Name
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
