
import * as ort from 'onnxruntime-web';
import { FOOD101_CLASSES, formatFoodLabel } from '../data/food101Classes';
import {
  InferenceResult,
  ModelLoadProgress,
  ModelPrediction,
  OnnxModelChoice,
} from '../types/nutrition';
import { imageFileToOnnxInputTensor } from '../utils/imagePreprocessing';

export const LOW_CONFIDENCE_THRESHOLD = 0.45;

const MODEL_CACHE_NAME = 'nutrivision-onnx-models-v1';

const LOCAL_MODEL_CANDIDATES = [
  {
    url: '/models/food101_model_INT8_matmul_gemm_only.onnx',
    name: 'MobileNetV3 Food-101 INT8 (ONNX)',
  },
  {
    url: '/models/mobilenetv3_food101.onnx',
    name: 'Local MobileNetV3 Food-101 (ONNX)',
  },
  {
    url: '/models/mobilenet_v2_food101.onnx',
    name: 'Local MobileNetV2 Food-101 (ONNX)',
  },
];

const REMOTE_MODEL_CATALOG = {
  'auto-mobilenet': {
    url: 'https://huggingface.co/AlexKoff88/mobilenet_v2_food101/resolve/main/mobilenet_v2_food101.onnx',
    name: 'MobileNetV2 Food-101 (ONNX · 9.8 MB)',
  },
  'swin-food101-q8': {
    url: 'https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX/resolve/main/onnx/model_quantized.onnx',
    name: 'Swin-Base Food-101 INT8 (ONNX · 93 MB)',
  },
} as const;

let cachedSession: ort.InferenceSession | null = null;
let cachedSessionKey: string | null = null;
let ortInitialized = false;

function configureOrtEnvironment(): void {
  if (ortInitialized) return;

  const baseUrl = '/';

  ort.env.wasm.wasmPaths =
    `${window.location.origin}${baseUrl}ort/`;

  if (!window.crossOriginIsolated) {
    ort.env.wasm.numThreads = 1;
  }

  ort.env.wasm.proxy = false;
  ortInitialized = true;
}

async function tryFetchLocalModel(): Promise<{
  buffer: ArrayBuffer;
  name: string;
} | null> {
  for (const candidate of LOCAL_MODEL_CANDIDATES) {
    try {
      const response = await fetch(candidate.url, {
        cache: 'no-store',
      });

      const contentType =
        response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('text/html')) {
        continue;
      }

      const buffer = await response.arrayBuffer();

      if (buffer.byteLength < 100_000) {
        continue;
      }

      const firstByte = new Uint8Array(buffer, 0, 1)[0];

      if (firstByte === 0x3c) {
        continue;
      }

      console.log('LOCAL ONNX MODEL FOUND:', {
        name: candidate.name,
        url: candidate.url,
        sizeMB: (buffer.byteLength / (1024 * 1024)).toFixed(2),
      });

      return {
        buffer,
        name: candidate.name,
      };
    } catch (error) {
      console.warn(
        `Could not load local model: ${candidate.name}`,
        error
      );
    }
  }

  return null;
}

async function fetchWithProgressAndCache(
  url: string,
  modelName: string,
  onProgress?: (progress: ModelLoadProgress) => void
): Promise<ArrayBuffer> {
  if ('caches' in window) {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);
      const cachedResponse = await cache.match(url);

      if (cachedResponse && cachedResponse.ok) {
        onProgress?.({
          stage: 'initializing',
          message: `Loading cached ${modelName} from browser storage...`,
          percent: 100,
          activeModelName: modelName,
        });

        return await cachedResponse.arrayBuffer();
      }
    } catch {
      // Continue to network fetch.
    }
  }

  onProgress?.({
    stage: 'downloading',
    message: `Downloading ${modelName} for local browser inference...`,
    percent: 0,
    activeModelName: modelName,
  });

  const response = await fetch(url, {
    mode: 'cors',
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(
      `Failed to download ONNX model (HTTP ${response.status}).`
    );
  }

  const totalBytes = Number(
    response.headers.get('content-length') || '0'
  );

  if (!response.body) {
    return await response.arrayBuffer();
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let receivedBytes = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    if (value) {
      chunks.push(value);
      receivedBytes += value.byteLength;

      const percent =
        totalBytes > 0
          ? Math.min(
              99,
              Math.round((receivedBytes / totalBytes) * 100)
            )
          : null;

      const mbDone = (
        receivedBytes /
        (1024 * 1024)
      ).toFixed(1);

      onProgress?.({
        stage: 'downloading',
        message:
          totalBytes > 0
            ? `Downloading ${modelName} (${mbDone} MB · ${percent}%)...`
            : `Downloading ${modelName} (${mbDone} MB)...`,
        percent,
        activeModelName: modelName,
      });
    }
  }

  const combined = new Uint8Array(receivedBytes);
  let offset = 0;

  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  if ('caches' in window) {
    try {
      const cache = await caches.open(MODEL_CACHE_NAME);

      await cache.put(
        url,
        new Response(combined.buffer, {
          headers: {
            'Content-Type': 'application/octet-stream',
          },
        })
      );
    } catch {
      // Ignore cache errors.
    }
  }

  return combined.buffer;
}

async function createOnnxSession(
  buffer: ArrayBuffer,
  modelName: string
): Promise<ort.InferenceSession> {
  const session = await ort.InferenceSession.create(
    new Uint8Array(buffer),
    {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    }
  );

  console.log('ONNX SESSION CREATED:', modelName);
  console.log('SESSION INPUT NAMES:', session.inputNames);
  console.log('SESSION OUTPUT NAMES:', session.outputNames);

  return session;
}

export async function ensureModelLoaded(
  choice: OnnxModelChoice,
  customOnnxFile: File | null,
  onProgress?: (progress: ModelLoadProgress) => void
): Promise<{
  session: ort.InferenceSession;
  modelId: string;
  modelDisplayName: string;
}> {
  configureOrtEnvironment();

  if (choice === 'custom-local') {
    if (!customOnnxFile) {
      throw new Error(
        'Please select a local .onnx Food-101 model file first.'
      );
    }

    const key =
      `custom:${customOnnxFile.name}:` +
      `${customOnnxFile.size}:${customOnnxFile.lastModified}`;

    if (cachedSession && cachedSessionKey === key) {
      return {
        session: cachedSession,
        modelId: 'custom-local',
        modelDisplayName: customOnnxFile.name,
      };
    }

    onProgress?.({
      stage: 'initializing',
      message: `Initializing local ONNX model (${customOnnxFile.name})...`,
      percent: 100,
      activeModelName: customOnnxFile.name,
    });

    const buffer = await customOnnxFile.arrayBuffer();

    const session = await createOnnxSession(
      buffer,
      customOnnxFile.name
    );

    cachedSession = session;
    cachedSessionKey = key;

    return {
      session,
      modelId: 'custom-local',
      modelDisplayName: `Custom ONNX (${customOnnxFile.name})`,
    };
  }

  if (choice === 'auto-mobilenet') {
    if (
      cachedSession &&
      cachedSessionKey?.startsWith('auto-mobilenet:')
    ) {
      return {
        session: cachedSession,
        modelId: 'auto-mobilenet',
        modelDisplayName: cachedSessionKey.replace(
          'auto-mobilenet:',
          ''
        ),
      };
    }

    const localModel = await tryFetchLocalModel();

    let buffer: ArrayBuffer;
    let modelName: string;

    if (localModel) {
      buffer = localModel.buffer;
      modelName = localModel.name;

      onProgress?.({
        stage: 'initializing',
        message: `Initializing ${modelName}...`,
        percent: 100,
        activeModelName: modelName,
      });
    } else {
      const remote = REMOTE_MODEL_CATALOG['auto-mobilenet'];

      buffer = await fetchWithProgressAndCache(
        remote.url,
        remote.name,
        onProgress
      );

      modelName = remote.name;
    }

    onProgress?.({
      stage: 'initializing',
      message: `Compiling WebAssembly inference graph for ${modelName}...`,
      percent: 100,
      activeModelName: modelName,
    });

    const session = await createOnnxSession(
      buffer,
      modelName
    );

    cachedSession = session;
    cachedSessionKey = `auto-mobilenet:${modelName}`;

    return {
      session,
      modelId: 'auto-mobilenet',
      modelDisplayName: modelName,
    };
  }

  const swinMeta = REMOTE_MODEL_CATALOG['swin-food101-q8'];

  const swinKey = `swin-food101-q8:${swinMeta.name}`;

  if (cachedSession && cachedSessionKey === swinKey) {
    return {
      session: cachedSession,
      modelId: 'swin-food101-q8',
      modelDisplayName: swinMeta.name,
    };
  }

  const swinBuffer = await fetchWithProgressAndCache(
    swinMeta.url,
    swinMeta.name,
    onProgress
  );

  onProgress?.({
    stage: 'initializing',
    message: `Compiling WebAssembly inference graph for ${swinMeta.name}...`,
    percent: 100,
    activeModelName: swinMeta.name,
  });

  const session = await createOnnxSession(
    swinBuffer,
    swinMeta.name
  );

  cachedSession = session;
  cachedSessionKey = swinKey;

  return {
    session,
    modelId: 'swin-food101-q8',
    modelDisplayName: swinMeta.name,
  };
}

function softmax(logits: Float32Array): number[] {
  let maxLogit = -Infinity;

  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maxLogit) {
      maxLogit = logits[i];
    }
  }

  const exps = new Array<number>(logits.length);
  let sumExp = 0;

  for (let i = 0; i < logits.length; i++) {
    const val = Math.exp(logits[i] - maxLogit);
    exps[i] = val;
    sumExp += val;
  }

  for (let i = 0; i < exps.length; i++) {
    exps[i] = sumExp > 0 ? exps[i] / sumExp : 0;
  }

  return exps;
}

export async function classifyFoodImage(
  imageFile: File,
  modelChoice: OnnxModelChoice,
  customOnnxFile: File | null,
  onProgress?: (progress: ModelLoadProgress) => void
): Promise<InferenceResult> {
  const {
    session,
    modelId,
    modelDisplayName,
  } = await ensureModelLoaded(
    modelChoice,
    customOnnxFile,
    onProgress
  );

  onProgress?.({
    stage: 'ready',
    message: 'Preprocessing image and running ONNX inference...',
    percent: 100,
    activeModelName: modelDisplayName,
  });

  const inputTensorData =
    await imageFileToOnnxInputTensor(imageFile);

  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];

  if (!inputName || !outputName) {
    throw new Error(
      'Loaded ONNX graph does not expose valid input/output tensor names.'
    );
  }

  console.log('MODEL INPUT NAMES:', session.inputNames);
  console.log('MODEL OUTPUT NAMES:', session.outputNames);

  console.log('MODEL INPUT DATA LENGTH:', inputTensorData.length);

  const inputTensor = new ort.Tensor(
    'float32',
    inputTensorData,
    [1, 3, 224, 224]
  );

  let inputMin = Infinity;
  let inputMax = -Infinity;

  for (let i = 0; i < inputTensorData.length; i++) {
    if (inputTensorData[i] < inputMin) {
      inputMin = inputTensorData[i];
    }

    if (inputTensorData[i] > inputMax) {
      inputMax = inputTensorData[i];
    }
  }

  console.log('INPUT TENSOR CHECK:', {
    length: inputTensorData.length,
    minimum: inputMin,
    maximum: inputMax,
    first10: Array.from(inputTensorData.slice(0, 10)),
  });

  const startMs = performance.now();

  const outputs = await session.run({
    [inputName]: inputTensor,
  });

  const inferenceTimeMs = Math.round(
    performance.now() - startMs
  );

  const rawOutput = outputs[outputName];

  console.log('RAW OUTPUT DETAILS:', {
    outputKeys: Object.keys(outputs),
    outputType: rawOutput?.constructor?.name,
    dataType: rawOutput?.data?.constructor?.name,
    dimensions: rawOutput?.dims,
    tensorType: rawOutput?.type,
    dataLength: rawOutput?.data?.length,
  });

  if (!rawOutput || !rawOutput.data) {
    throw new Error('Model returned an empty output tensor.');
  }

  const logits = Float32Array.from(
    rawOutput.data as Float32Array
  );

  let outputMin = Infinity;
  let outputMax = -Infinity;

  for (let i = 0; i < logits.length; i++) {
    if (logits[i] < outputMin) {
      outputMin = logits[i];
    }

    if (logits[i] > outputMax) {
      outputMax = logits[i];
    }
  }

  console.log('MODEL OUTPUT CHECK:', {
    length: logits.length,
    minimum: outputMin,
    maximum: outputMax,
    first10: Array.from(logits.slice(0, 10)),
  });

  if (logits.length !== FOOD101_CLASSES.length) {
    throw new Error(
      `Expected ${FOOD101_CLASSES.length} Food-101 output classes, but model produced ${logits.length}.`
    );
  }

  if (!Array.from(logits).every(Number.isFinite)) {
    throw new Error(
      'Model returned invalid non-finite prediction values.'
    );
  }

  const probabilities = softmax(logits);

  const ranked: ModelPrediction[] = probabilities
    .map((prob, index) => {
      const classId = FOOD101_CLASSES[index];

      return {
        classId,
        displayName: formatFoodLabel(classId),
        confidence: prob,
        classIndex: index,
      };
    })
    .sort((a, b) => b.confidence - a.confidence);

  const topPrediction = ranked[0];
  const alternatives = ranked.slice(1, 4);

  return {
    topPrediction,
    alternatives,
    isLowConfidence:
      topPrediction.confidence < LOW_CONFIDENCE_THRESHOLD,
    inferenceTimeMs,
    modelId,
    modelDisplayName,
  };
}
