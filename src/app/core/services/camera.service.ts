import { Injectable, signal } from '@angular/core';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';

export type CameraCaptureStatus = 'captured' | 'cancelled' | 'denied' | 'error';

export interface CameraCaptureResult {
  status: CameraCaptureStatus;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CameraService {
  readonly capturedPhoto = signal<string | null>(null);
  readonly capturing = signal(false);

  async openCamera(): Promise<CameraCaptureResult> {
    this.capturing.set(true);

    try {
      const photo = await Camera.getPhoto({
        source: CameraSource.Camera,
        resultType: CameraResultType.DataUrl,
        quality: 86,
        allowEditing: false,
        correctOrientation: true,
        saveToGallery: false,
        webUseInput: true,
        promptLabelHeader: 'Portföy belgesi ekle',
        promptLabelPhoto: 'Galeriden seç',
        promptLabelPicture: 'Fotoğraf çek',
        promptLabelCancel: 'Vazgeç',
      });

      const dataUrl = this.resolveDataUrl(photo);
      if (!dataUrl) {
        return {
          status: 'error',
          message: 'Fotoğraf verisi okunamadı. Lütfen yeniden deneyin.',
        };
      }

      this.capturedPhoto.set(dataUrl);
      return {
        status: 'captured',
        message: 'Fotoğraf yalnızca bu oturumun önizlemesine eklendi.',
      };
    } catch (error) {
      const message = error instanceof Error ? error.message.toLocaleLowerCase('tr-TR') : '';

      if (message.includes('cancel') || message.includes('cancelled') || message.includes('canceled')) {
        return { status: 'cancelled', message: 'Kamera işlemi iptal edildi.' };
      }

      if (message.includes('denied') || message.includes('permission')) {
        return {
          status: 'denied',
          message: 'Kamerayı açmak için cihaz ayarlarından kamera izni vermelisiniz.',
        };
      }

      return {
        status: 'error',
        message: 'Kamera açılamadı. Cihaz izinlerini kontrol edip yeniden deneyin.',
      };
    } finally {
      this.capturing.set(false);
    }
  }

  clearPhoto(): void {
    this.capturedPhoto.set(null);
  }

  private resolveDataUrl(photo: Photo): string | null {
    if (photo.dataUrl) {
      return photo.dataUrl;
    }

    if (photo.webPath) {
      return photo.webPath;
    }

    return null;
  }
}
