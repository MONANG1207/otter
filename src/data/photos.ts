import { photoJpegQuality, photoMaxSidePx } from '../core/config';
import type { Photo } from './models';

export function shrinkPhoto(file: File): Promise<Photo> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('photoReadFailed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('photoDecodeFailed'));
      img.onload = () => {
        const scale = Math.min(1, photoMaxSidePx / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('photoCanvasFailed'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const src = canvas.toDataURL('image/jpeg', photoJpegQuality);
        resolve({
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          src,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
