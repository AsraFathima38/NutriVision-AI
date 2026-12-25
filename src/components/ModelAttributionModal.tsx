import React from 'react';
import { X, Shield, BookOpen, Cpu } from 'lucide-react';

interface ModelAttributionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ModelAttributionModal: React.FC<ModelAttributionModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="nv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attribution-title"
      onClick={onClose}
    >
      <div className="nv-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="nv-modal-header">
          <h2 id="attribution-title">Model Attribution, Dataset &amp; Privacy</h2>
          <button
            type="button"
            className="nv-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="nv-modal-body">
          <div className="nv-modal-section">
            <h3>
              <Cpu size={16} /> Machine Learning Models &amp; Runtime
            </h3>
            <ul>
              <li>
                <strong>Inference Runtime:</strong> ONNX Runtime Web (MIT License) executing
                locally in WebAssembly.
              </li>
              <li>
                <strong>Default Vision Model:</strong>{' '}
                <code>AlexKoff88/mobilenet_v2_food101</code> (Apache-2.0 License, Torchvision
                MobileNetV2 trained on Food-101, 9.8 MB ONNX). Also supports dropping a
                custom-exported <code>mobilenetv3_food101.onnx</code> into{' '}
                <code>public/models/</code>.
              </li>
              <li>
                <strong>Optional High-Accuracy Model:</strong>{' '}
                <code>onnx-community/swin-finetuned-food101-ONNX</code> (Apache-2.0 License,
                INT8 quantized Swin-Base, 93 MB).
              </li>
            </ul>
          </div>

          <div className="nv-modal-section">
            <h3>
              <BookOpen size={16} /> Datasets &amp; Nutrition References
            </h3>
            <ul>
              <li>
                <strong>Food-101 Dataset:</strong> Bossard, Guillaumin, &amp; Van Gool (ECCV
                2014) — 101 food categories.
              </li>
              <li>
                <strong>Nutrition Dataset:</strong> Per-100g reference values compiled locally in{' '}
                <code>src/data/food101Nutrition.ts</code> based on USDA FoodData Central (SR
                Legacy &amp; FNDDS standard composite dishes). Values are approximations and vary by
                recipe and cooking oil.
              </li>
            </ul>
          </div>

          <div className="nv-modal-section">
            <h3>
              <Shield size={16} /> Privacy &amp; Local Storage
            </h3>
            <p>
              No photos, predictions, or meal logs are ever sent to any cloud API or third-party
              database. Downloaded ONNX weights are cached in browser <code>CacheStorage</code> and
              saved meal logs reside strictly in local <code>IndexedDB</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
