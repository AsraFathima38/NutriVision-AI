
import React from 'react';
import { Leaf, History, Sparkles, Info, FlaskConical } from 'lucide-react';

export type ActiveTab = 'analyzer' | 'history' | 'testing';

interface NavbarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  savedCount: number;
  onOpenAttribution: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onChangeTab,
  savedCount,
  onOpenAttribution,
}) => {
  return (
    <header className="nv-navbar">
      <div className="nv-container nv-navbar-inner">
        <button
          type="button"
          className="nv-brand"
          onClick={() => onChangeTab('analyzer')}
          aria-label="NutriVision AI Home"
        >
          <span className="nv-brand-icon">
            <Leaf size={20} strokeWidth={2.4} />
          </span>
          <span className="nv-brand-text">
            <strong>NutriVision AI</strong>
            <small>Local ONNX Nutrition Analyzer</small>
          </span>
        </button>

        <nav className="nv-nav-links" aria-label="Main navigation">
          <button
            type="button"
            className={`nv-nav-btn ${activeTab === 'analyzer' ? 'is-active' : ''}`}
            onClick={() => onChangeTab('analyzer')}
          >
            <Sparkles size={16} />
            <span>Analyze Meal</span>
          </button>

          <button
            type="button"
            className={`nv-nav-btn ${activeTab === 'history' ? 'is-active' : ''}`}
            onClick={() => onChangeTab('history')}
          >
            <History size={16} />
            <span>Meal History</span>
            {savedCount > 0 && (
              <span className="nv-pill-count">{savedCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`nv-nav-btn ${activeTab === 'testing' ? 'is-active' : ''}`}
            onClick={() => onChangeTab('testing')}
          >
            <FlaskConical size={16} />
            <span>Model Testing</span>
          </button>

          <button
            type="button"
            className="nv-icon-btn"
            title="Model Attribution, Dataset & Privacy"
            aria-label="Model Attribution, Dataset & Privacy"
            onClick={onOpenAttribution}
          >
            <Info size={18} />
          </button>
        </nav>
      </div>
    </header>
  );
};
