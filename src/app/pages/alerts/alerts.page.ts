import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToast,
  IonToggle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { NotificationService } from '../../core/services/notification.service';
import { formatClock, formatFundPrice } from '../../core/utils/formatters';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonTitle,
    IonToast,
    IonToggle,
    IonToolbar,
  ],
  templateUrl: './alerts.page.html',
  styleUrl: './alerts.page.scss',
})
export class AlertsPage {
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly nativeAvailable = this.notificationService.nativeAvailable;
  readonly permission = this.notificationService.permission;
  readonly rules = this.notificationService.rules;
  readonly events = this.notificationService.events;
  readonly signalsEnabled = signal(true);
  readonly sending = signal(false);
  readonly toastOpen = signal(false);
  readonly toastMessage = signal('');

  readonly activeRuleCount = computed(() => this.rules().filter((rule) => rule.active).length);

  formatClock = formatClock;
  formatFundPrice = formatFundPrice;

  get permissionLabel(): string {
    switch (this.permission()) {
      case 'granted':
        return 'İzin verildi';
      case 'denied':
        return 'İzin reddedildi';
      case 'unavailable':
        return 'Web simülasyonu';
      default:
        return 'İzin bekliyor';
    }
  }

  async requestPermission(): Promise<void> {
    const granted = await this.notificationService.requestPermission();
    this.showToast(
      granted
        ? 'Native bildirim izni verildi'
        : this.nativeAvailable
          ? 'Bildirim izni verilmedi'
          : 'Web önizlemede uygulama içi bildirim kullanılıyor',
    );
  }

  async sendTest(): Promise<void> {
    this.sending.set(true);
    try {
      const result = await this.notificationService.sendTestNotification();
      this.showToast(
        result === 'native'
          ? 'Deneme bildirimi 3 saniye sonrasına planlandı'
          : result === 'simulation'
            ? 'Web için bildirim akışı simüle edildi'
            : 'Bildirim göndermek için izin gerekli',
      );
    } finally {
      this.sending.set(false);
    }
  }

  removeRule(id: number): void {
    this.notificationService.removeRule(id);
    this.showToast('Fiyat alarmı silindi');
  }

  openDiscover(): void {
    void this.router.navigate(['/discover']);
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    this.toastOpen.set(true);
  }
}
