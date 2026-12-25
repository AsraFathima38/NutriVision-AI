import React from 'react';
import { ShieldCheck, Cpu, Database, ArrowDown } from 'lucide-react';

interface HeroLandingProps {
  onJumpToUpload: () => void;
}

export const HeroLanding: React.FC<HeroLandingProps> = ({ onJumpToUpload }) => {
  return (
    <section className="nv-hero">
      <div className="nv-container nv-hero-grid">
        <div className="nv-hero-copy">
          <div className="nv-badge-green">
            <Cpu size={14} />
            <span>100% Browser Inference · ONNX Runtime Web</span>
          </div>

          <h1>
            Instant Food Recognition &amp; Nutrition Insights,{' '}
            <span className="nv-text-gradient">Privately On-Device</span>
          </h1>

          <p className="nv-hero-subtitle">
            Upload a meal photograph to classify across 101 Food-101 dishes using an open-source
            ONNX neural network running right in your browser. Adjust your portion in grams,
            inspect macro breakdowns, and track daily intake locally—no API keys or cloud tracking.
          </p>

          <div className="nv-hero-actions">
            <button type="button" className="nv-btn nv-btn-primary" onClick={onJumpToUpload}>
              <span>Analyze a Food Photo</span>
              <ArrowDown size={17} />
            </button>
          </div>

          <div className="nv-trust-row">
            <div className="nv-trust-item">
              <ShieldCheck size={17} />
              <span>Zero external image uploads</span>
            </div>
            <div className="nv-trust-item">
              <Database size={17} />
              <span>USDA-referenced 101-dish dataset</span>
            </div>
          </div>
        </div>

        <div className="nv-hero-card">
          <div className="nv-workflow-header">
            <span className="nv-dot-pulse" />
            <strong>How NutriVision AI Works</strong>
          </div>
          <ol className="nv-workflow-steps">
            <li>
              <span className="nv-step-num">1</span>
              <div>
                <strong>Upload Meal Photo</strong>
                <p>JPG or PNG image preprocessed locally to a 224×224 NCHW tensor.</p>
              </div>
            </li>
            <li>
              <span className="nv-step-num">2</span>
              <div>
                <strong>Local ONNX Classification</strong>
                <p>Top-1 + 3 alternatives with transparent softmax confidence scores.</p>
              </div>
            </li>
            <li>
              <span className="nv-step-num">3</span>
              <div>
                <strong>Confirm Portion &amp; Dish</strong>
                <p>Adjust gram weight manually and verify low-confidence predictions.</p>
              </div>
            </li>
            <li>
              <span className="nv-step-num">4</span>
              <div>
                <strong>Interactive Nutrition Report</strong>
                <p>Calories, macros, fibre, sugar, charts &amp; IndexedDB meal history.</p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
};
