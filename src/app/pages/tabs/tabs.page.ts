import { Component, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonModal,
  IonTabBar,
  IonTabButton,
  IonTabs,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/angular/standalone';
import { CameraService } from '../../core/services/camera.service';

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonLabel,
    IonModal,
    IonTabBar,
    IonTabButton,
    IonTabs,
    IonTitle,
    IonToast,
    IonToolbar,
  ],
  templateUrl: './tabs.page.html',
  styleUrl: './tabs.page.scss',
})
export class TabsPage {
  private readonly cameraService = inject(CameraService);

  readonly capturedPhoto = this.cameraService.capturedPhoto;
  readonly capturing = this.cameraService.capturing;
  readonly previewOpen = signal(false);
  readonly toastOpen = signal(false);
  readonly toastMessage = signal('');

  async openCamera(): Promise<void> {
    const result = await this.cameraService.openCamera();

    if (result.status === 'captured') {
      this.previewOpen.set(true);
    }

    if (result.status !== 'cancelled') {
      this.toastMessage.set(result.message);
      this.toastOpen.set(true);
    }
  }

  closePreview(): void {
    this.previewOpen.set(false);
  }

  removePhoto(): void {
    this.cameraService.clearPhoto();
    this.previewOpen.set(false);
    this.toastMessage.set('Fotoğraf bu oturumdan kaldırıldı.');
    this.toastOpen.set(true);
  }
}
