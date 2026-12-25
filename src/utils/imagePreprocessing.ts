const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png)$/i;
const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

// Standard ImageNet / Food-101 Torchvision normalization constants
const IMAGENET_MEAN = [0.485, 0.456, 0.406] as const;
const IMAGENET_STD = [0.229, 0.224, 0.225] as const;
const MODEL_INPUT_SIZE = 224;
const RESIZE_SHORT_SIDE = 256;

export interface ValidatedImageData {
  objectUrl: string;
  thumbnailDataUrl: string;
  width: number;
  height: number;
  fileName: string;
  fileSizeBytes: number;
}

/**
 * Validates file extension, MIME type, size, and verifies that the browser
 * can genuinely decode the file into non-zero pixel dimensions.
 */
export async function validateAndPrepareImage(file: File): Promise<ValidatedImageData> {
  if (!file) {
    throw new Error('No file was provided.');
  }

  const hasValidMime = ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
  const hasValidExt = ALLOWED_EXTENSIONS.test(file.name);

  if (!hasValidMime && !hasValidExt) {
    throw new Error(
      'Unsupported file format. Please upload a JPG, JPEG, or PNG food photograph.'
    );
  }

  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image exceeds the 20 MB size limit. Please choose a smaller photo.');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(
      'This file could not be decoded as a valid image. Please try another JPG or PNG photo.'
    );
  }

  try {
    if (bitmap.width < 16 || bitmap.height < 16) {
      throw new Error('Image resolution is too small (minimum 16x16 pixels required).');
    }

    const thumbnailDataUrl = createCompressedThumbnail(bitmap, 240);
    const objectUrl = URL.createObjectURL(file);

    return {
      objectUrl,
      thumbnailDataUrl,
      width: bitmap.width,
      height: bitmap.height,
      fileName: file.name,
      fileSizeBytes: file.size,
    };
  } finally {
    bitmap.close();
  }
}

function createCompressedThumbnail(bitmap: ImageBitmap, maxSide: number): string {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
  const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL('image/jpeg', 0.78);
}

/**
 * Converts an uploaded File into a Float32Array tensor shaped [1, 3, 224, 224] (NCHW)
 * matching PyTorch Torchvision eval preprocessing:
 *   1. Resize shorter side to 256 px (preserving aspect ratio)
 *   2. Center-crop 224x224 px
 *   3. Normalize RGB channels with ImageNet mean & std
 */
export async function imageFileToOnnxInputTensor(file: File): Promise<Float32Array> {
  const bitmap = await createImageBitmap(file);

  try {
    const { width, height } = bitmap;
    const scale = RESIZE_SHORT_SIDE / Math.min(width, height);
    const resizedW = Math.round(width * scale);
    const resizedH = Math.round(height * scale);

    // Step 1: Resize onto temporary canvas
    const resizeCanvas = document.createElement('canvas');
    resizeCanvas.width = resizedW;
    resizeCanvas.height = resizedH;
    const resizeCtx = resizeCanvas.getContext('2d');
    if (!resizeCtx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }
    resizeCtx.imageSmoothingEnabled = true;
    resizeCtx.imageSmoothingQuality = 'high';
    resizeCtx.drawImage(bitmap, 0, 0, resizedW, resizedH);

    // Step 2: Center crop 224x224
    const cropX = Math.max(0, Math.floor((resizedW - MODEL_INPUT_SIZE) / 2));
    const cropY = Math.max(0, Math.floor((resizedH - MODEL_INPUT_SIZE) / 2));

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = MODEL_INPUT_SIZE;
    cropCanvas.height = MODEL_INPUT_SIZE;
    const cropCtx = cropCanvas.getContext('2d');
    if (!cropCtx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    cropCtx.drawImage(
      resizeCanvas,
      cropX,
      cropY,
      MODEL_INPUT_SIZE,
      MODEL_INPUT_SIZE,
      0,
      0,
      MODEL_INPUT_SIZE,
      MODEL_INPUT_SIZE
    );

    const { data } = cropCtx.getImageData(0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
    const pixelCount = MODEL_INPUT_SIZE * MODEL_INPUT_SIZE;
    const tensorData = new Float32Array(3 * pixelCount);

    // Step 3: Convert RGBA HWC -> normalized RGB CHW
    for (let i = 0; i < pixelCount; i++) {
      const rgbaOffset = i * 4;
      const r = data[rgbaOffset] / 255;
      const g = data[rgbaOffset + 1] / 255;
      const b = data[rgbaOffset + 2] / 255;

      tensorData[i] = (r - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
      tensorData[pixelCount + i] = (g - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
      tensorData[2 * pixelCount + i] = (b - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
    }

    return tensorData;
  } finally {
    bitmap.close();
  }
}
