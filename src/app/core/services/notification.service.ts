import { effect, inject, Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  Fund,
  NotificationEvent,
  PriceAlertRule,
} from '../models/fund.model';
import { formatFundPrice } from '../utils/formatters';
import { FundSimulatorService } from './fund-simulator.service';

type PermissionState = 'prompt' | 'granted' | 'denied' | 'unavailable';
export type NotificationResult = 'native' | 'simulation' | 'denied';

const RULES_KEY = 'pusula-price-alerts';
const CHANNEL_ID = 'fund-alerts';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly simulator = inject(FundSimulatorService);
  private readonly triggering = new Set<number>();

  readonly nativeAvailable = Capacitor.isNativePlatform();
  readonly permission = signal<PermissionState>(
    this.nativeAvailable ? 'prompt' : 'unavailable',
  );
  readonly rules = signal<PriceAlertRule[]>(this.loadRules());
  readonly events = signal<NotificationEvent[]>([
    {
      id: 1,
      title: 'Simülasyon hazır',
      message: 'Fon fiyatları her birkaç saniyede bir otomatik güncelleniyor.',
      createdAt: Date.now(),
      kind: 'system',
    },
  ]);

  constructor() {
    effect(() => {
      const funds = this.simulator.funds();
      const activeRules = this.rules().filter((rule) => rule.active && !rule.triggered);

      for (const rule of activeRules) {
        const fund = funds.find((item) => item.code === rule.code);
        if (!fund) {
          continue;
        }

        const reached =
          rule.direction === 'above'
            ? fund.price >= rule.targetPrice
            : fund.price <= rule.targetPrice;

        if (reached && !this.triggering.has(rule.id)) {
          void this.triggerRule(rule, fund);
        }
      }
    });
  }

  async initialize(): Promise<void> {
    if (!this.nativeAvailable) {
      return;
    }

    try {
      const status = await LocalNotifications.checkPermissions();
      this.permission.set(this.mapPermission(status.display));

      if (status.display === 'granted') {
        await this.ensureAndroidChannel();
      }

      await LocalNotifications.addListener('localNotificationReceived', (notification) => {
        this.addEvent({
          title: notification.title ?? 'Fon bildirimi',
          message: notification.body ?? 'Yeni bir piyasa sinyali var.',
          kind: 'market',
        });
      });
    } catch {
      this.permission.set('denied');
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!this.nativeAvailable) {
      this.permission.set('unavailable');
      return false;
    }

    try {
      const result = await LocalNotifications.requestPermissions();
      const permission = this.mapPermission(result.display);
      this.permission.set(permission);

      if (permission === 'granted') {
        await this.ensureAndroidChannel();
        return true;
      }
    } catch {
      this.permission.set('denied');
    }

    return false;
  }

  async sendTestNotification(): Promise<NotificationResult> {
    if (!this.nativeAvailable) {
      setTimeout(() => {
        this.addEvent({
          title: 'Pusula Fon deneme bildirimi',
          message: 'Web simülasyonu çalıştı. Native cihazda bu mesaj sistem bildirimi olur.',
          kind: 'system',
        });
      }, 1_500);
      return 'simulation';
    }

    const granted =
      this.permission() === 'granted' ? true : await this.requestPermission();
    if (!granted) {
      return 'denied';
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Date.now() % 2_000_000_000),
          title: 'Pusula Fon hazır ✨',
          body: 'Native bildirim başarıyla çalışıyor.',
          channelId: CHANNEL_ID,
          schedule: { at: new Date(Date.now() + 3_000) },
          extra: { route: '/alerts', source: 'test' },
        },
      ],
    });

    this.addEvent({
      title: 'Deneme bildirimi planlandı',
      message: '3 saniye sonra cihaz bildirimi gösterilecek.',
      kind: 'system',
    });
    return 'native';
  }

  addPriceAlert(fund: Fund, targetPrice: number, direction: 'above' | 'below'): void {
    const rule: PriceAlertRule = {
      id: Date.now(),
      code: fund.code,
      fundName: fund.name,
      targetPrice,
      direction,
      active: true,
      triggered: false,
      createdAt: Date.now(),
    };

    this.rules.update((rules) => [rule, ...rules]);
    this.persistRules();
    this.addEvent({
      title: `${fund.code} fiyat alarmı kuruldu`,
      message: `${direction === 'above' ? 'Üstünde' : 'Altında'}: ${formatFundPrice(targetPrice)}`,
      kind: 'price',
    });
  }

  removeRule(id: number): void {
    this.rules.update((rules) => rules.filter((rule) => rule.id !== id));
    this.persistRules();
  }

  private async triggerRule(rule: PriceAlertRule, fund: Fund): Promise<void> {
    this.triggering.add(rule.id);

    try {
      this.rules.update((rules) =>
        rules.map((item) =>
          item.id === rule.id ? { ...item, active: false, triggered: true } : item,
        ),
      );
      this.persistRules();

      const body = `${fund.code} ${formatFundPrice(fund.price)} seviyesine ulaştı.`;
      this.addEvent({ title: `${fund.code} alarmı tetiklendi`, message: body, kind: 'price' });

      if (this.nativeAvailable && this.permission() === 'granted') {
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.floor(rule.id % 2_000_000_000),
              title: `${fund.code} fiyat alarmı`,
              body,
              channelId: CHANNEL_ID,
              schedule: { at: new Date(Date.now() + 500) },
              extra: { route: `/fund/${fund.code}`, code: fund.code },
            },
          ],
        });
      }
    } finally {
      this.triggering.delete(rule.id);
    }
  }

  private async ensureAndroidChannel(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') {
      return;
    }

    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Fon fiyat alarmları',
      description: 'Takip edilen fonların fiyat ve getiri bildirimleri',
      importance: 5,
      visibility: 1,
      vibration: true,
    });
  }

  private mapPermission(value: string): PermissionState {
    if (value === 'granted') {
      return 'granted';
    }
    if (value === 'denied') {
      return 'denied';
    }
    return 'prompt';
  }

  private addEvent(event: Omit<NotificationEvent, 'id' | 'createdAt'>): void {
    this.events.update((events) => [
      { ...event, id: Date.now() + Math.floor(Math.random() * 100), createdAt: Date.now() },
      ...events,
    ].slice(0, 20));
  }

  private loadRules(): PriceAlertRule[] {
    try {
      const raw = localStorage.getItem(RULES_KEY);
      return raw ? (JSON.parse(raw) as PriceAlertRule[]) : [];
    } catch {
      return [];
    }
  }

  private persistRules(): void {
    try {
      localStorage.setItem(RULES_KEY, JSON.stringify(this.rules()));
    } catch {
      // Depolama kapalıysa alarmlar mevcut oturumda çalışmaya devam eder.
    }
  }
}
