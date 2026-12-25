
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ActiveTab, Navbar } from './components/Navbar';
import { HeroLanding } from './components/HeroLanding';
import { ModelStatusBanner } from './components/ModelStatusBanner';
import { ImageUploader } from './components/ImageUploader';
import { PredictionPanel } from './components/PredictionPanel';
import { PortionEstimator } from './components/PortionEstimator';
import { NutritionDashboard } from './components/NutritionDashboard';
import { MealHistoryPanel } from './components/MealHistoryPanel';
import { ModelAttributionModal } from './components/ModelAttributionModal';
import ModelEvaluation from './components/ModelEvaluation';
import { getFoodNutritionEntry } from './data/food101Nutrition';
import {
  clearAllMealHistory,
  deleteMealFromHistory,
  getAllSavedMeals,
  saveMealToHistory,
} from './services/mealHistoryDb';
import { calculateFoodNutrition } from './services/nutritionCalculator';
import { classifyFoodImage } from './services/onnxFoodClassifier';
import {
  InferenceResult,
  ModelLoadProgress,
  OnnxModelChoice,
  SavedMealRecord,
} from './types/nutrition';
import { getTodayDateKey } from './utils/formatters';
import {
  ValidatedImageData,
  validateAndPrepareImage,
} from './utils/imagePreprocessing';

export const App: React.FC = () => {
  const workspaceRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('analyzer');
  const [attributionOpen, setAttributionOpen] = useState(false);

  const [modelChoice, setModelChoice] =
    useState<OnnxModelChoice>('auto-mobilenet');
  const [customOnnxFile, setCustomOnnxFile] = useState<File | null>(null);
  const [modelProgress, setModelProgress] = useState<ModelLoadProgress>({
    stage: 'idle',
    message: '',
    percent: null,
    activeModelName: null,
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageData, setImageData] = useState<ValidatedImageData | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [inferenceResult, setInferenceResult] =
    useState<InferenceResult | null>(null);
  const [confirmedFoodId, setConfirmedFoodId] = useState<string>('');
  const [wasManuallyConfirmed, setWasManuallyConfirmed] = useState(false);
  const [portionGrams, setPortionGrams] = useState<number>(200);
  const [currentMealSaved, setCurrentMealSaved] = useState(false);

  const [savedMeals, setSavedMeals] = useState<SavedMealRecord[]>([]);
  const [viewingHistoryMeal, setViewingHistoryMeal] =
    useState<SavedMealRecord | null>(null);

  const loadMealsFromDb = useCallback(async () => {
    try {
      const meals = await getAllSavedMeals();
      setSavedMeals(meals);
    } catch {
      // Keep the history empty if local storage is unavailable.
    }
  }, []);

  useEffect(() => {
    loadMealsFromDb();
  }, [loadMealsFromDb]);

  useEffect(() => {
    return () => {
      if (imageData?.objectUrl) {
        URL.revokeObjectURL(imageData.objectUrl);
      }
    };
  }, [imageData]);

  const handleFileSelected = async (file: File) => {
    setUploadError(null);

    try {
      const validated = await validateAndPrepareImage(file);

      if (imageData?.objectUrl) {
        URL.revokeObjectURL(imageData.objectUrl);
      }

      setSelectedFile(file);
      setImageData(validated);
      setInferenceResult(null);
      setConfirmedFoodId('');
      setWasManuallyConfirmed(false);
      setCurrentMealSaved(false);
      setViewingHistoryMeal(null);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Unable to validate the uploaded image.'
      );
    }
  };

  const handleRemoveImage = () => {
    if (imageData?.objectUrl) {
      URL.revokeObjectURL(imageData.objectUrl);
    }

    setSelectedFile(null);
    setImageData(null);
    setUploadError(null);
    setInferenceResult(null);
    setConfirmedFoodId('');
    setWasManuallyConfirmed(false);
    setCurrentMealSaved(false);
  };

  const handleAnalyzeFood = async () => {
    if (!selectedFile) return;

    setUploadError(null);
    setIsAnalyzing(true);
    setCurrentMealSaved(false);
    setViewingHistoryMeal(null);

    try {
      const result = await classifyFoodImage(
        selectedFile,
        modelChoice,
        customOnnxFile,
        setModelProgress
      );

      setInferenceResult(result);

      const topId = result.topPrediction.classId;
      setConfirmedFoodId(topId);
      setWasManuallyConfirmed(false);

      const entry = getFoodNutritionEntry(topId);
      setPortionGrams(entry?.defaultPortionGrams ?? 200);

      setModelProgress({
        stage: 'ready',
        message: `Ready · ${result.modelDisplayName} (${result.inferenceTimeMs} ms)`,
        percent: 100,
        activeModelName: result.modelDisplayName,
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unexpected error during ONNX inference.';

      setUploadError(msg);
      setModelProgress({
        stage: 'error',
        message: msg,
        percent: null,
        activeModelName: null,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectFoodCategory = (
    foodId: string,
    manualOverride: boolean
  ) => {
    setConfirmedFoodId(foodId);
    setWasManuallyConfirmed(manualOverride);
    setCurrentMealSaved(false);
    setViewingHistoryMeal(null);

    const entry = getFoodNutritionEntry(foodId);

    if (entry) {
      setPortionGrams(entry.defaultPortionGrams);
    }
  };

  const handleChangePortion = (grams: number) => {
    setPortionGrams(grams);
    setCurrentMealSaved(false);
  };

  const activeNutritionReport = useMemo(() => {
    if (viewingHistoryMeal) {
      return calculateFoodNutrition(
        viewingHistoryMeal.foodId,
        viewingHistoryMeal.portionGrams
      );
    }

    if (!confirmedFoodId) return null;

    return calculateFoodNutrition(confirmedFoodId, portionGrams);
  }, [confirmedFoodId, portionGrams, viewingHistoryMeal]);

  const handleSaveCurrentMeal = async () => {
    if (!activeNutritionReport || !imageData || !inferenceResult) return;

    const record: SavedMealRecord = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      dateKey: getTodayDateKey(),
      foodId: activeNutritionReport.foodId,
      foodName: activeNutritionReport.foodName,
      portionGrams: activeNutritionReport.portionGrams,
      confidence:
        confirmedFoodId === inferenceResult.topPrediction.classId
          ? inferenceResult.topPrediction.confidence
          : null,
      wasManuallyConfirmed,
      nutritionAvailable: activeNutritionReport.available,
      nutrients: activeNutritionReport.totals,
      imageThumbnailDataUrl: imageData.thumbnailDataUrl,
      modelUsed: inferenceResult.modelDisplayName,
    };

    await saveMealToHistory(record);
    setCurrentMealSaved(true);
    await loadMealsFromDb();
  };

  const handleDeleteMeal = async (id: string) => {
    await deleteMealFromHistory(id);

    if (viewingHistoryMeal?.id === id) {
      setViewingHistoryMeal(null);
    }

    await loadMealsFromDb();
  };

  const handleClearAllMeals = async () => {
    if (window.confirm('Delete all saved meals from local browser storage?')) {
      await clearAllMealHistory();
      setViewingHistoryMeal(null);
      await loadMealsFromDb();
    }
  };

  const handleViewHistoryMeal = (meal: SavedMealRecord) => {
    setViewingHistoryMeal(meal);
    setActiveTab('analyzer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToWorkspace = () => {
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="nv-app">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);

          if (tab === 'history') {
            setViewingHistoryMeal(null);
          }
        }}
        savedCount={savedMeals.length}
        onOpenAttribution={() => setAttributionOpen(true)}
      />

      <main className="nv-main">
        {activeTab === 'analyzer' && (
          <>
            {viewingHistoryMeal ? (
              <div className="nv-container nv-section-pad">
                <button
                  type="button"
                  className="nv-btn nv-btn-secondary nv-btn-sm nv-back-btn"
                  onClick={() => {
                    setViewingHistoryMeal(null);
                    setActiveTab('history');
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Back to Meal History</span>
                </button>

                {activeNutritionReport && (
                  <NutritionDashboard
                    imageObjectUrl={
                      viewingHistoryMeal.imageThumbnailDataUrl || null
                    }
                    report={activeNutritionReport}
                    confidence={viewingHistoryMeal.confidence}
                    isSaved={true}
                    onSaveMeal={() => {}}
                  />
                )}
              </div>
            ) : (
              <>
                <HeroLanding onJumpToUpload={jumpToWorkspace} />

                <div ref={workspaceRef} className="nv-container nv-workspace">
                  <ModelStatusBanner
                    modelChoice={modelChoice}
                    onChangeModelChoice={setModelChoice}
                    customOnnxFile={customOnnxFile}
                    onSelectCustomOnnxFile={setCustomOnnxFile}
                    progress={modelProgress}
                  />

                  <div className="nv-analyzer-grid">
                    <div className="nv-left-col">
                      <ImageUploader
                        imageData={imageData}
                        isAnalyzing={isAnalyzing}
                        errorMessage={uploadError}
                        onFileSelected={handleFileSelected}
                        onRemoveImage={handleRemoveImage}
                        onAnalyze={handleAnalyzeFood}
                      />
                    </div>

                    <div className="nv-right-col">
                      {inferenceResult ? (
                        <>
                          <PredictionPanel
                            inferenceResult={inferenceResult}
                            confirmedFoodId={confirmedFoodId}
                            onSelectFoodCategory={handleSelectFoodCategory}
                          />

                          <PortionEstimator
                            confirmedFoodId={confirmedFoodId}
                            portionGrams={portionGrams}
                            onChangePortionGrams={handleChangePortion}
                          />
                        </>
                      ) : (
                        <div className="nv-card nv-placeholder-panel">
                          <span className="nv-badge-green">
                            Awaiting Image Analysis
                          </span>

                          <h3>
                            Upload a meal photo and click &ldquo;Analyse
                            Food&rdquo;
                          </h3>

                          <p>
                            Once analyzed locally by the ONNX Food-101
                            classifier, you will see the predicted category,
                            top 3 alternatives with confidence scores, portion
                            controls in grams, and an interactive nutrition
                            dashboard.
                          </p>

                          <div className="nv-supported-preview">
                            <strong>
                              101 Supported Food-101 Categories Include:
                            </strong>
                            <p>
                              Pizza, Ramen, Sushi, Bibimbap, Chicken Curry,
                              Samosa, Tacos, Grilled Salmon, Caesar Salad,
                              Hamburger, Cheesecake, Waffles &amp; 89 more.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {inferenceResult && activeNutritionReport && (
                    <NutritionDashboard
                      imageObjectUrl={imageData?.objectUrl ?? null}
                      report={activeNutritionReport}
                      confidence={
                        confirmedFoodId === inferenceResult.topPrediction.classId
                          ? inferenceResult.topPrediction.confidence
                          : null
                      }
                      isSaved={currentMealSaved}
                      onSaveMeal={handleSaveCurrentMeal}
                    />
                  )}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <div className="nv-container nv-section-pad">
            <MealHistoryPanel
              meals={savedMeals}
              onViewMeal={handleViewHistoryMeal}
              onDeleteMeal={handleDeleteMeal}
              onClearAllMeals={handleClearAllMeals}
              onGoToAnalyzer={() => setActiveTab('analyzer')}
            />
          </div>
        )}

        {activeTab === 'testing' && <ModelEvaluation />}
      </main>

      <footer className="nv-footer">
        <div className="nv-container nv-footer-inner">
          <span>
            <strong>NutriVision AI</strong> · Privacy-first local ONNX food &amp;
            nutrition analysis
          </span>

          <button
            type="button"
            className="nv-link-btn"
            onClick={() => setAttributionOpen(true)}
          >
            Model Attribution, USDA Dataset &amp; Licences
          </button>
        </div>
      </footer>

      <ModelAttributionModal
        isOpen={attributionOpen}
        onClose={() => setAttributionOpen(false)}
      />
    </div>
  );
};

export default App;
