
import React, { useEffect, useState } from 'react';
import {
  FOOD101_CLASSES,
  formatFoodLabel,
} from '../data/food101Classes';
import { classifyFoodImage } from '../services/onnxFoodClassifier';
import {
  EvaluationRecord,
  getAllEvaluationRecords,
  saveEvaluationRecord,
  clearAllEvaluationRecords,
} from '../services/mealHistoryDb';
import { InferenceResult } from '../types/nutrition';

const ModelEvaluation: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [actualLabel, setActualLabel] = useState(FOOD101_CLASSES[0]);
  const [latestActualLabel, setLatestActualLabel] = useState('');
  const [result, setResult] = useState<InferenceResult | null>(null);
  const [records, setRecords] = useState<EvaluationRecord[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const savedRecords = await getAllEvaluationRecords();
      setRecords(savedRecords);
    } catch {
      setError('Unable to load saved testing results.');
    }
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }

    setSelectedFile(file);
    setResult(null);
    setError('');
  };

  const handleTestImage = async () => {
    if (!selectedFile) {
      setError('Please upload a food image first.');
      return;
    }

    setIsTesting(true);
    setError('');
    setResult(null);

    try {
      const testedLabel = actualLabel;

      const prediction = await classifyFoodImage(
        selectedFile,
        'auto-mobilenet',
        null
      );

      setResult(prediction);
      setLatestActualLabel(testedLabel);

      const record: EvaluationRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        fileName: selectedFile.name,
        actualLabel: testedLabel,
        predictedLabel: prediction.topPrediction.classId,
        confidence: prediction.topPrediction.confidence,
        inferenceTimeMs: prediction.inferenceTimeMs,
        modelName: prediction.modelDisplayName,
        isCorrect:
          testedLabel === prediction.topPrediction.classId,
        createdAt: Date.now(),
      };

      await saveEvaluationRecord(record);
      await loadRecords();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Image testing failed. Please try again.'
      );
    } finally {
      setIsTesting(false);
    }
  };

  // Download evaluation records as CSV
  const handleExportCSV = () => {
    if (records.length === 0) {
      setError('No testing records available to export.');
      return;
    }

    const headers = [
      'Image Name',
      'Actual Label',
      'Predicted Label',
      'Confidence (%)',
      'Inference Time (ms)',
      'Model Name',
      'Result',
      'Tested At',
    ];

    const escapeCSV = (value: string | number) => {
      const text = String(value);
      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = records.map((record) => [
      record.fileName,
      formatFoodLabel(record.actualLabel),
      formatFoodLabel(record.predictedLabel),
      (record.confidence * 100).toFixed(2),
      record.inferenceTimeMs.toFixed(2),
      record.modelName,
      record.actualLabel === record.predictedLabel
        ? 'Correct'
        : 'Incorrect',
      new Date(record.createdAt).toISOString(),
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) => row.map(escapeCSV).join(',')),
    ].join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `NutriVision_Model_Evaluation_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearResults = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete all testing results?'
    );

    if (!confirmed) return;

    try {
      await clearAllEvaluationRecords();
      setRecords([]);
      setResult(null);
      setLatestActualLabel('');
      setError('');
    } catch {
      setError('Unable to clear testing results.');
    }
  };

  // Overall evaluation metrics
  const totalTests = records.length;

  const correctTests = records.filter(
    (record) => record.actualLabel === record.predictedLabel
  ).length;

  const incorrectTests = totalTests - correctTests;

  const accuracy =
    totalTests > 0 ? (correctTests / totalTests) * 100 : 0;

  const averageInferenceTime =
    totalTests > 0
      ? records.reduce(
          (total, record) => total + record.inferenceTimeMs,
          0
        ) / totalTests
      : 0;

  // Categories appearing in actual or predicted labels
  const matrixLabels = Array.from(
    new Set(
      records.flatMap((record) => [
        record.actualLabel,
        record.predictedLabel,
      ])
    )
  ).sort((a, b) =>
    formatFoodLabel(a).localeCompare(formatFoodLabel(b))
  );

  // Build confusion matrix
  const confusionMatrix: Record<string, Record<string, number>> = {};

  matrixLabels.forEach((actual) => {
    confusionMatrix[actual] = {};

    matrixLabels.forEach((predicted) => {
      confusionMatrix[actual][predicted] = 0;
    });
  });

  records.forEach((record) => {
    confusionMatrix[record.actualLabel][record.predictedLabel] += 1;
  });

  // Per-class accuracy
  const classSummaries = Array.from(
    new Set(records.map((record) => record.actualLabel))
  )
    .sort((a, b) =>
      formatFoodLabel(a).localeCompare(formatFoodLabel(b))
    )
    .map((food) => {
      const classRecords = records.filter(
        (record) => record.actualLabel === food
      );

      const classCorrect = classRecords.filter(
        (record) => record.actualLabel === record.predictedLabel
      ).length;

      const classIncorrect = classRecords.length - classCorrect;

      const wrongPredictions: Record<string, number> = {};

      classRecords
        .filter((record) => record.actualLabel !== record.predictedLabel)
        .forEach((record) => {
          wrongPredictions[record.predictedLabel] =
            (wrongPredictions[record.predictedLabel] || 0) + 1;
        });

      const commonWrongPrediction = Object.entries(wrongPredictions)
        .sort((a, b) => b[1] - a[1])[0];

      return {
        food,
        total: classRecords.length,
        correct: classCorrect,
        incorrect: classIncorrect,
        accuracy:
          classRecords.length > 0
            ? (classCorrect / classRecords.length) * 100
            : 0,
        commonWrongPrediction: commonWrongPrediction
          ? formatFoodLabel(commonWrongPrediction[0])
          : 'None',
      };
    });

  return (
    <div className="nv-evaluation-container">
      <div className="nv-evaluation-header">
        <h1>Model Testing & Evaluation</h1>
        <p>
          Test your existing Food-101 ONNX model using your own
          labelled food images.
        </p>
        <span>Pre-trained model · Local browser inference</span>
      </div>

      {/* Upload and test */}
      <div className="nv-evaluation-card">
        <h2>Upload Test Image</h2>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />

        {selectedFile && (
          <p>
            Selected image: <strong>{selectedFile.name}</strong>
          </p>
        )}

        <label htmlFor="actual-food-label">
          Select the actual food label
        </label>

        <select
          id="actual-food-label"
          value={actualLabel}
          onChange={(event) => setActualLabel(event.target.value)}
        >
          {FOOD101_CLASSES.map((food) => (
            <option key={food} value={food}>
              {formatFoodLabel(food)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleTestImage}
          disabled={!selectedFile || isTesting}
        >
          {isTesting ? 'Testing Image...' : 'Test Image'}
        </button>

        {error && <p role="alert">{error}</p>}
      </div>

      {/* Latest prediction */}
      {result && (
        <div className="nv-evaluation-card">
          <h2>Latest Prediction</h2>

          <p>
            Predicted food:{' '}
            <strong>
              {formatFoodLabel(result.topPrediction.classId)}
            </strong>
          </p>

          <p>
            Confidence:{' '}
            {(result.topPrediction.confidence * 100).toFixed(2)}%
          </p>

          <p>
            Inference time: {result.inferenceTimeMs.toFixed(2)} ms
          </p>

          <p>
            Actual label:{' '}
            <strong>{formatFoodLabel(latestActualLabel)}</strong>
          </p>

          <p>
            Result:{' '}
            <strong>
              {latestActualLabel === result.topPrediction.classId
                ? 'Correct Prediction'
                : 'Incorrect Prediction'}
            </strong>
          </p>
        </div>
      )}

      {/* Overall summary */}
      <div className="nv-evaluation-card">
        <h2>Testing Summary</h2>

        <div className="nv-evaluation-stats">
          <div>
            <h3>{totalTests}</h3>
            <p>Total Images Tested</p>
          </div>

          <div>
            <h3>{correctTests}</h3>
            <p>Correct Predictions</p>
          </div>

          <div>
            <h3>{incorrectTests}</h3>
            <p>Incorrect Predictions</p>
          </div>

          <div>
            <h3>{accuracy.toFixed(2)}%</h3>
            <p>Top-1 Accuracy</p>
          </div>

          <div>
            <h3>{averageInferenceTime.toFixed(2)} ms</h3>
            <p>Average Inference Time</p>
          </div>
        </div>
      </div>

      {/* Visual performance charts */}
      <div className="nv-evaluation-card">
        <h2>Model Performance Visualization</h2>

        <h3>Prediction Overview</h3>

        {totalTests === 0 ? (
          <p>No evaluation data available yet.</p>
        ) : (
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'center',
            flexWrap: 'wrap',
            margin: '20px 0'
          }}>
            <div
              role="img"
              aria-label={`${accuracy.toFixed(1)} percent accuracy`}
              style={{
                width: '150px',
                height: '150px',
                flexShrink: 0,
                borderRadius: '50%',
                background: `conic-gradient(#16a34a 0% ${accuracy}%, #ef4444 ${accuracy}% 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div style={{
                width: '105px',
                height: '105px',
                borderRadius: '50%',
                background: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}>
                <strong>{accuracy.toFixed(1)}%</strong>
                <small>Accuracy</small>
              </div>
            </div>

            <div>
              <p>
                <span style={{ color: '#16a34a' }}>●</span>
                {' '}Correct: <strong>{correctTests}</strong>
              </p>
              <p>
                <span style={{ color: '#ef4444' }}>●</span>
                {' '}Incorrect: <strong>{incorrectTests}</strong>
              </p>
              <p>
                Total tested: <strong>{totalTests}</strong>
              </p>
            </div>
          </div>
        )}

        <h3>Per-Class Accuracy Chart</h3>

        {classSummaries.length === 0 ? (
          <p>No class evaluation data available.</p>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            marginTop: '20px'
          }}>
            {classSummaries.map((item) => (
              <div key={item.food}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '10px',
                  marginBottom: '6px'
                }}>
                  <strong>{formatFoodLabel(item.food)}</strong>
                  <span>{item.accuracy.toFixed(1)}%</span>
                </div>

                <div style={{
                  height: '12px',
                  background: '#e5e7eb',
                  borderRadius: '20px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${item.accuracy}%`,
                    height: '100%',
                    background: item.accuracy >= 70
                      ? '#16a34a'
                      : item.accuracy >= 40
                        ? '#eab308'
                        : '#ef4444',
                    borderRadius: '20px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>

                <small>
                  {item.correct} correct out of {item.total} images
                </small>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Per-class accuracy table */}
      <div className="nv-evaluation-card">
        <h2>Per-Class Accuracy</h2>

        <p>
          Performance for each food category with at least one
          manually labelled test image.
        </p>

        {classSummaries.length === 0 ? (
          <p>No class evaluation data available yet.</p>
        ) : (
          <div className="nv-evaluation-table-wrap">
            <table className="nv-evaluation-table">
              <thead>
                <tr>
                  <th>Food Category</th>
                  <th>Test Images</th>
                  <th>Correct</th>
                  <th>Incorrect</th>
                  <th>Accuracy</th>
                  <th>Common Wrong Prediction</th>
                </tr>
              </thead>

              <tbody>
                {classSummaries.map((item) => (
                  <tr key={item.food}>
                    <td>{formatFoodLabel(item.food)}</td>
                    <td>{item.total}</td>
                    <td>{item.correct}</td>
                    <td>{item.incorrect}</td>
                    <td>{item.accuracy.toFixed(2)}%</td>
                    <td>{item.commonWrongPrediction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confusion matrix */}
      <div className="nv-evaluation-card">
        <h2>Confusion Matrix</h2>

        <p>
          Rows represent actual food labels. Columns represent
          predicted food labels. Diagonal values are correct
          predictions; other values show misclassifications.
        </p>

        {records.length === 0 ? (
          <p>Test images to generate the confusion matrix.</p>
        ) : (
          <div className="nv-evaluation-table-wrap">
            <table className="nv-evaluation-table">
              <thead>
                <tr>
                  <th>Actual / Predicted</th>
                  {matrixLabels.map((label) => (
                    <th key={label}>
                      {formatFoodLabel(label)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {matrixLabels.map((actual) => (
                  <tr key={actual}>
                    <th>{formatFoodLabel(actual)}</th>

                    {matrixLabels.map((predicted) => {
                      const count =
                        confusionMatrix[actual][predicted];

                      return (
                        <td
                          key={predicted}
                          style={{
                            fontWeight: count > 0 ? 700 : 400,
                            backgroundColor:
                              count > 0
                                ? actual === predicted
                                  ? '#dcfce7'
                                  : '#fee2e2'
                                : undefined,
                          }}
                        >
                          {count}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detailed results */}
      <div className="nv-evaluation-card">
        <div className="nv-evaluation-results-header">
          <h2>Test Results</h2>

          {records.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap'
            }}>
              <button
                type="button"
                onClick={handleExportCSV}
              >
                Download CSV
              </button>

              <button
                type="button"
                onClick={handleClearResults}
              >
                Clear Results
              </button>
            </div>
          )}
        </div>

        {records.length === 0 ? (
          <p>No test images have been evaluated yet.</p>
        ) : (
          <div className="nv-evaluation-table-wrap">
            <table className="nv-evaluation-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Actual Label</th>
                  <th>Predicted Label</th>
                  <th>Confidence</th>
                  <th>Inference Time</th>
                  <th>Result</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.fileName}</td>
                    <td>{formatFoodLabel(record.actualLabel)}</td>
                    <td>{formatFoodLabel(record.predictedLabel)}</td>
                    <td>
                      {(record.confidence * 100).toFixed(2)}%
                    </td>
                    <td>
                      {record.inferenceTimeMs.toFixed(2)} ms
                    </td>
                    <td>
                      {record.actualLabel === record.predictedLabel
                        ? 'Correct'
                        : 'Incorrect'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="nv-evaluation-note">
        Note: These are manually labelled evaluation samples.
        Uploaded images are not used to retrain the existing model.
        Only testing results are saved locally in your browser.
        Per-class accuracy is based on the test samples available
        for each actual food category.
      </p>
    </div>
  );
};

export default ModelEvaluation;
