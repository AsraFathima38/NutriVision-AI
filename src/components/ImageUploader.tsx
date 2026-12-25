import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  Trash2,
  RefreshCw,
  Loader2,
  Image as ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import { ValidatedImageData } from '../utils/imagePreprocessing';

interface ImageUploaderProps {
  imageData: ValidatedImageData | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onFileSelected: (file: File) => void;
  onRemoveImage: () => void;
  onAnalyze: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  imageData,
  isAnalyzing,
  errorMessage,
  onFileSelected,
  onRemoveImage,
  onAnalyze,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (files && files[0]) {
      onFileSelected(files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const formattedSize = imageData
    ? `${(imageData.fileSizeBytes / 1024).toFixed(0)} KB`
    : '';

  return (
    <div className="nv-card nv-uploader-card">
      <div className="nv-card-header">
        <div>
          <h2>1. Upload Food Photograph</h2>
          <p>Supported formats: JPG, JPEG, PNG (max 20 MB)</p>
        </div>
        {imageData && (
          <span className="nv-chip-neutral">
            <ImageIcon size={13} />
            {imageData.width}×{imageData.height} · {formattedSize}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        className="nv-hidden-input"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {!imageData ? (
        <div
          className={`nv-dropzone ${isDragging ? 'is-dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <div className="nv-dropzone-icon">
            <UploadCloud size={32} />
          </div>
          <strong>Click to choose a food image or drag &amp; drop</strong>
          <span>Your photo stays completely inside your browser</span>
        </div>
      ) : (
        <div className="nv-preview-wrapper">
          <div className="nv-preview-frame">
            <img
              src={imageData.objectUrl}
              alt={`Uploaded food preview: ${imageData.fileName}`}
              className="nv-preview-img"
            />
            {isAnalyzing && (
              <div className="nv-preview-overlay">
                <Loader2 size={28} className="nv-spin" />
                <span>Analyzing image locally...</span>
              </div>
            )}
          </div>

          <div className="nv-preview-meta">
            <span className="nv-filename" title={imageData.fileName}>
              {imageData.fileName}
            </span>
            <div className="nv-preview-actions">
              <button
                type="button"
                className="nv-btn nv-btn-secondary nv-btn-sm"
                onClick={() => inputRef.current?.click()}
                disabled={isAnalyzing}
              >
                <RefreshCw size={14} />
                <span>Replace</span>
              </button>
              <button
                type="button"
                className="nv-btn nv-btn-ghost-danger nv-btn-sm"
                onClick={onRemoveImage}
                disabled={isAnalyzing}
              >
                <Trash2 size={14} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="nv-alert nv-alert-danger" role="alert">
          <AlertTriangle size={17} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="nv-analyze-footer">
        <button
          type="button"
          className="nv-btn nv-btn-primary nv-btn-lg nv-btn-full"
          disabled={!imageData || isAnalyzing}
          onClick={onAnalyze}
        >
          {isAnalyzing ? (
            <>
              <Loader2 size={18} className="nv-spin" />
              <span>Running ONNX Inference...</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span>Analyse Food</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
