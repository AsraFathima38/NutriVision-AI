
# NutriVision AI — AI-Powered Food Nutrition Analyzer

NutriVision AI is a privacy-first, responsive web application that identifies food from images and estimates its nutritional composition. It uses a locally hosted Food-101 ONNX model with ONNX Runtime Web to perform image classification directly in the browser.

The application supports 101 food categories, nutrition estimation, portion adjustment, meal history, and model evaluation using manually uploaded and labelled food images.

No paid APIs, cloud databases, Gemini/OpenAI API keys, or external AI services are required.

---

## Key Features

### 1. AI-Powered Food Recognition
- Uses a pre-trained MobileNetV3 Food-101 INT8 ONNX model.
- Performs image classification locally in the browser using ONNX Runtime Web.
- Supports 101 Food-101 food categories.
- Displays the Top-1 prediction and alternative predictions.
- Shows prediction confidence scores.
- Provides a low-confidence safeguard when prediction confidence falls below 45%.
- Allows users to verify or manually select a food category.

### 2. Interactive Portion Estimator
- Supports Small, Standard, Large, and Sharing portion presets.
- Allows custom portion adjustment using a slider and numeric input.
- Estimates nutrition based on the selected portion in grams.
- Displays a notice explaining that image-based portion estimation is approximate.

### 3. Nutrition Dashboard
Provides estimated nutritional information for:
- Calories (kcal)
- Protein (g)
- Carbohydrates (g)
- Fat (g)
- Fibre (g)
- Sugar (g)

Additional features:
- Interactive nutrition visualizations.
- Macro distribution charts.
- Daily reference comparisons.
- Transparent handling of unavailable nutrition information.

### 4. Meal History & Daily Summary
- Stores meal records locally using IndexedDB.
- Displays previously saved meal reports.
- Supports viewing and deleting individual meal records.
- Provides daily nutrition summaries.
- Tracks calorie intake against a customizable daily goal.

### 5. Model Testing & Evaluation
- Allows users to upload their own food images directly into the application.
- Provides a selection of actual food labels from the 101 Food-101 categories.
- Runs image classification using the existing ONNX model.
- Compares actual labels with predicted labels.
- Records prediction confidence and inference time.
- Tracks correct and incorrect predictions.
- Calculates Top-1 accuracy based on evaluated samples.
- Stores testing results locally using IndexedDB.

**Important:** Model Testing evaluates the existing pre-trained model. Manually uploaded images are custom evaluation samples and are not used to retrain or fine-tune the model. This is not the official Food-101 test dataset.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Machine Learning | MobileNetV3, ONNX |
| Model Runtime | ONNX Runtime Web |
| Image Processing | JavaScript, WebAssembly |
| Data Storage | IndexedDB |
| Styling | CSS |
| Development Tools | VS Code, Git, GitHub |

---

## Project Structure

```text
nutrivision-ai/
│
├── public/
│   └── models/
│       └── food101_model_INT8_matmul_gemm_only.onnx
│
├── scripts/
│   └── download-model.mjs
│
├── src/
│   ├── components/
│   │   ├── DailySummaryCard.tsx
│   │   ├── HeroLanding.tsx
│   │   ├── ImageUploader.tsx
│   │   ├── MealHistoryPanel.tsx
│   │   ├── ModelAttributionModal.tsx
│   │   ├── ModelStatusBanner.tsx
│   │   ├── ModelEvaluation.tsx
│   │   ├── Navbar.tsx
│   │   ├── NutritionCharts.tsx
│   │   ├── NutritionDashboard.tsx
│   │   ├── PortionEstimator.tsx
│   │   └── PredictionPanel.tsx
│   │
│   ├── data/
│   │   ├── food101Classes.ts
│   │   └── food101Nutrition.ts
│   │
│   ├── services/
│   │   ├── mealHistoryDb.ts
│   │   ├── nutritionCalculator.ts
│   │   └── onnxFoodClassifier.ts
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── types/
│   │   └── nutrition.ts
│   │
│   ├── utils/
│   │   ├── formatters.ts
│   │   └── imagePreprocessing.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── LICENSE
└── README.md
```

---

## Prerequisites

- Node.js 18.18 or later.
- npm.
- A modern browser supporting WebAssembly and IndexedDB.
- Git (optional, for version control).

---

## Quick Start

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd nutrivision-ai
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173
```

### 5. Build for production

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

---

## Machine Learning Model

**Model:** MobileNetV3 Food-101 INT8 (ONNX)

**Model file:**
```text
public/models/food101_model_INT8_matmul_gemm_only.onnx
```

The model performs food image classification locally in the browser.

The application uses ONNX Runtime Web to load the model and perform inference without requiring a remote inference API.

Image preprocessing includes resizing, center cropping, and ImageNet normalization to prepare images for model inference.

---

## Data Privacy

NutriVision AI is designed with a local-first approach.

- Food image classification runs in the browser.
- No paid AI APIs are required.
- Meal history is stored locally using IndexedDB.
- Model evaluation records are stored locally in the browser.
- No external database is required.

---

## Limitations

- Food recognition depends on the quality and similarity of the uploaded image.
- Prediction confidence does not guarantee classification accuracy.
- Nutrition values are estimates and may vary depending on ingredients and preparation methods.
- Portion estimation from a 2D image is approximate.
- Model evaluation accuracy depends on the manually labelled test samples and their diversity.
- Testing uploaded images does not retrain the existing model.

---

## Future Improvements

- Expand food recognition capabilities.
- Improve food classification accuracy.
- Enhance nutrition estimation.
- Add more detailed model evaluation metrics.
- Improve visualization of prediction performance.
- Explore additional locally executable machine learning models.

---

## Project Goal

The goal of NutriVision AI is to combine machine learning, web development, and nutrition analysis into a privacy-focused application that makes food recognition and nutritional awareness more accessible.

---

**Developed as an AI/ML and software development project.**
