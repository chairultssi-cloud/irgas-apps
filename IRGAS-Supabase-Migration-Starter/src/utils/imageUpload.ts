/**
 * High-Definition Image Processor for IRGAS FC Application.
 * Preserves TRUE original visual clarity, sharpness, and vibrant colors (HD quality, anti-pecah, anti-blur)
 * while leveraging modern WebP/JPEG encoding to keep the file size lightweight and safe for Firebase Firestore.
 */

export interface ProcessImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  targetQuality?: number;
  maxByteSize?: number;
}

export async function processImageFile(
  file: File,
  maxWidth = 1400,
  maxHeight = 1400,
  targetQuality = 0.92,
  maxByteSize = 480000 // ~350KB binary, completely safe for Firestore 1MB document limit
): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    // Validate file type
    if (!file.type.startsWith('image/') && !file.name.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)) {
      reject(new Error('File yang dipilih bukan format gambar yang didukung.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = (readerEvent) => {
      const img = new Image();

      img.onload = () => {
        try {
          const originalWidth = img.naturalWidth || img.width;
          const originalHeight = img.naturalHeight || img.height;

          let targetWidth = originalWidth;
          let targetHeight = originalHeight;

          // Scale smoothly ONLY if image exceeds maximum allowable HD dimensions
          if (targetWidth > maxWidth || targetHeight > maxHeight) {
            const ratio = Math.min(maxWidth / targetWidth, maxHeight / targetHeight);
            targetWidth = Math.round(targetWidth * ratio);
            targetHeight = Math.round(targetHeight * ratio);
          }

          const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');

          const renderCanvas = (w: number, h: number, q: number, format: 'webp' | 'jpeg' | 'png'): string => {
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, w);
            canvas.height = Math.max(1, h);

            const ctx = canvas.getContext('2d', { alpha: true });
            if (!ctx) return readerEvent.target?.result as string;

            // Premium high-fidelity bicubic smoothing
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // If not PNG or WebP with alpha, use clean white background instead of muddy slate
            if (format === 'jpeg') {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, w, h);
            } else {
              ctx.clearRect(0, 0, w, h);
            }

            ctx.drawImage(img, 0, 0, w, h);

            if (format === 'png') {
              return canvas.toDataURL('image/png');
            }
            if (format === 'webp') {
              const res = canvas.toDataURL('image/webp', q);
              if (res.startsWith('data:image/webp')) return res;
            }
            return canvas.toDataURL('image/jpeg', q);
          };

          // 1. If PNG with transparency (e.g. club emblem/badge), check if lossless PNG fits comfortably
          if (isPng) {
            const pngData = renderCanvas(targetWidth, targetHeight, 1.0, 'png');
            if (pngData.length <= maxByteSize) {
              resolve(pngData);
              return;
            }
          }

          // 2. High-Quality WebP (near-lossless clarity, 40-60% lighter than JPEG without blurring)
          let currentQ = Math.max(0.88, targetQuality);
          let currentW = targetWidth;
          let currentH = targetHeight;

          let output = renderCanvas(currentW, currentH, currentQ, 'webp');

          // If still over maxByteSize, gently balance dimensions while keeping quality crisp (never drop below 0.85)
          let attempts = 0;
          while (output.length > maxByteSize && attempts < 3) {
            attempts++;
            currentW = Math.round(currentW * 0.90);
            currentH = Math.round(currentH * 0.90);
            currentQ = Math.max(0.85, currentQ - 0.03);
            output = renderCanvas(currentW, currentH, currentQ, 'webp');
          }

          // If output is within bounds or no more gentle steps
          resolve(output);
        } catch (canvasErr) {
          console.warn('Canvas processing fallback to raw file:', canvasErr);
          resolve(readerEvent.target?.result as string);
        }
      };

      img.onerror = () => {
        reject(new Error('Gagal memuat file foto dari perangkat.'));
      };

      img.src = readerEvent.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('Gagal membaca data foto dari memori perangkat.'));
    };

    reader.readAsDataURL(file);
  });
}
