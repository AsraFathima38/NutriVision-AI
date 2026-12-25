import React, { useRef } from 'react';
import { Cpu, Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ModelLoadProgress, OnnxModelChoice } from '../types/nutrition';

interface ModelStatusBannerProps {
  modelChoice: OnnxModelChoice;
  onChangeModelChoice: (choice: OnnxModelChoice) => void;
  customOnnxFile: File | null;
  onSelectCustomOnnxFile: (file: File | null) => void;
  progress: ModelLoadProgress;
}

export const ModelStatusBanner: React.FC<ModelStatusBannerProps> = ({
  modelChoice,
  onChangeModelChoice,
  customOnnxFile,
  onSelectCustomOnnxFile,
  progress,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="nv-card nv-model-bar">
      <div className="nv-model-bar-top">
        <div className="nv-model-title">
          <Cpu size={18} className="nv-icon-green" />
          <div>
            <strong>ONNX Vision Engine</strong>
            <span className="nv-muted-inline">
              Runs locally via WebAssembly (`onnxruntime-web`)
            </span>
          </div>
        </div>

        <div className="nv-model-controls">
          <label className="nv-sr-only" htmlFor="model-selector">
            Select Food-101 ONNX model
          </label>
          <select
            id="model-selector"
            className="nv-select"
            value={modelChoice}
            onChange={(e) => onChangeModelChoice(e.target.value as OnnxModelChoice)}
          >
            <option value="auto-mobilenet">
              MobileNet Food-101 (Fast · ~9.8 MB, prefers local /models/)
            </option>
            <option value="swin-food101-q8">
              Swin-Base Food-101 INT8 (High Accuracy 92% · ~93 MB)
            </option>
            <option value="custom-local">
              Custom Local .onnx File (e.g. MobileNetV3 Food-101)
            </option>
          </select>

          {modelChoice === 'custom-local' && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".onnx"
                className="nv-hidden-input"
                onChange={(e) => onSelectCustomOnnxFile(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                className="nv-btn nv-btn-secondary nv-btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                <span>{customOnnxFile ? customOnnxFile.name : 'Choose .onnx'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {progress.stage !== 'idle' && (
        <div
          className={`nv-model-progress ${
            progress.stage === 'error' ? 'is-error' : ''
          }`}
        >
          <div className="nv-progress-row">
            {progress.stage === 'downloading' || progress.stage === 'initializing' ? (
              <Loader2 size={15} className="nv-spin" />
            ) : progress.stage === 'error' ? (
              <AlertCircle size={15} />
            ) : (
              <CheckCircle2 size={15} className="nv-icon-green" />
            )}
            <span>{progress.message}</span>
          </div>
          {progress.percent !== null && progress.stage === 'downloading' && (
            <div className="nv-progress-track">
              <div
                className="nv-progress-fill"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
