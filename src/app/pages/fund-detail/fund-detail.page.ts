import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToast,
  IonToolbar,
  NavController,
} from '@ionic/angular/standalone';
import { NotificationService } from '../../core/services/notification.service';
import { FundSimulatorService } from '../../core/services/fund-simulator.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import {
  formatCompact,
  formatFundPrice,
  formatInteger,
  formatReturn,
  returnTone,
} from '../../core/utils/formatters';
import { ReturnPillComponent } from '../../shared/components/return-pill.component';
import { SparklineComponent } from '../../shared/components/sparkline.component';

type DetailTab = 'overview' | 'distribution';

@Component({
  selector: 'app-fund-detail',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonNote,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToast,
    IonToolbar,
    ReturnPillComponent,
    SparklineComponent,
  ],
  templateUrl: './fund-detail.page.html',
  styleUrl: './fund-detail.page.scss',
})
export class FundDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly navController = inject(NavController);
  private readonly simulator = inject(FundSimulatorService);
  private readonly watchlist = inject(WatchlistService);
  private readonly notifications = inject(NotificationService);

  readonly code = this.route.snapshot.paramMap.get('code') ?? 'AFA';
  readonly fund = computed(() => this.simulator.funds().find((item) => item.code === this.code));
  readonly activeTab = signal<DetailTab>('overview');
  readonly alarmModalOpen = signal(false);
  readonly alarmDirection = signal<'above' | 'below'>('above');
  readonly alarmTarget = signal(0);
  readonly toastOpen = signal(false);
  readonly toastMessage = signal('');

  readonly similarFunds = computed(() => {
    const current = this.fund();
    return current
      ? this.simulator
          .funds()
          .filter((item) => item.code !== current.code && item.category === current.category)
          .slice(0, 3)
      : [];
  });

  readonly allocation = computed(() => {
    const category = this.fund()?.category;
    switch (category) {
      case 'Hisse Senedi':
        return [
          { label: 'Yurt dışı hisse', value: 64, color: '#7769ff' },
          { label: 'BIST hisseleri', value: 23, color: '#34d9a8' },
          { label: 'Nakit / Diğer', value: 13, color: '#ffb657' },
        ];
      case 'Altın':
        return [
          { label: 'Altın ve kıymetli maden', value: 82, color: '#f4c45c' },
          { label: 'Kira sertifikası', value: 11, color: '#7769ff' },
          { label: 'Nakit / Diğer', value: 7, color: '#34d9a8' },
        ];
      case 'Para Piyasası':
        return [
          { label: 'Ters repo', value: 58, color: '#34d9a8' },
          { label: 'Mevduat', value: 31, color: '#55b8ff' },
          { label: 'Diğer', value: 11, color: '#7769ff' },
        ];
      default:
        return [
          { label: 'Borçlanma araçları', value: 46, color: '#55b8ff' },
          { label: 'Hisse senedi', value: 36, color: '#7769ff' },
          { label: 'Nakit / Diğer', value: 18, color: '#34d9a8' },
        ];
    }
  });

  readonly allocationGradient = computed(() => {
    let start = 0;
    const segments = this.allocation().map((item) => {
      const end = start + item.value;
      const segment = `${item.color} ${start}% ${end}%`;
      start = end;
      return segment;
    });
    return `conic-gradient(${segments.join(', ')})`;
  });

  readonly returnCards = computed(() => {
    const current = this.fund();
    return current
      ? [
          { label: 'Bugün', value: current.dailyReturn },
          { label: '1 Hafta', value: current.weeklyReturn },
          { label: '1 Ay', value: current.monthlyReturn },
          { label: '1 Yıl', value: current.yearlyReturn },
        ]
      : [];
  });

  formatCompact = formatCompact;
  formatFundPrice = formatFundPrice;
  formatInteger = formatInteger;
  formatReturn = formatReturn;
  returnTone = returnTone;

  performanceBarWidth(value: number): number {
    return Math.min(100, Math.max(8, Math.abs(value) * 3));
  }

  goBack(): void {
    this.navController.back();
  }

  setTab(value: string | number | undefined): void {
    if (value === 'overview' || value === 'distribution') {
      this.activeTab.set(value);
    }
  }

  isFavorite(): boolean {
    return this.watchlist.isSelected(this.code);
  }

  toggleFavorite(): void {
    const selected = this.watchlist.toggle(this.code);
    this.showToast(selected ? `${this.code} takip listene eklendi` : `${this.code} takipten çıkarıldı`);
  }

  openAlarmModal(): void {
    const current = this.fund();
    if (!current) {
      return;
    }
    this.alarmDirection.set('above');
    this.alarmTarget.set(Number((current.price * 1.015).toFixed(6)));
    this.alarmModalOpen.set(true);
  }

  setAlarmTarget(value: string | number | null | undefined): void {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) {
      this.alarmTarget.set(numeric);
    }
  }

  setAlarmDirection(value: string | number | undefined): void {
    if (value === 'above' || value === 'below') {
      this.alarmDirection.set(value);
    }
  }

  createAlarm(): void {
    const current = this.fund();
    if (!current || this.alarmTarget() <= 0) {
      return;
    }

    this.notifications.addPriceAlert(current, this.alarmTarget(), this.alarmDirection());
    this.alarmModalOpen.set(false);
    this.showToast(`${current.code} fiyat alarmı kuruldu`);
  }

  simulatePurchase(): void {
    this.showToast('Alım emri simüle edildi — gerçek işlem yapılmadı');
  }

  openSimilar(code: string): void {
    void this.router.navigate(['/fund', code]);
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    this.toastOpen.set(true);
  }
}
