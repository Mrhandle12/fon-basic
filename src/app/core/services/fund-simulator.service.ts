import { Injectable, OnDestroy, signal } from '@angular/core';
import { FUND_SEED } from '../data/funds';
import { Fund } from '../models/fund.model';

@Injectable({ providedIn: 'root' })
export class FundSimulatorService implements OnDestroy {
  readonly funds = signal<Fund[]>(FUND_SEED.map((fund) => this.cloneFund(fund)));
  readonly lastTickAt = signal(Date.now());
  readonly marketOpen = signal(true);
  readonly tickCount = signal(0);

  private intervalId?: ReturnType<typeof setInterval>;

  constructor() {
    this.intervalId = setInterval(() => this.applyMarketTick(), 2_800);
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  refreshNow(): void {
    this.applyMarketTick(2.25);
  }

  private applyMarketTick(multiplier = 1): void {
    const timestamp = Date.now();

    this.funds.update((funds) =>
      funds.map((fund) => {
        const categoryVolatility =
          fund.category === 'Hisse Senedi' || fund.category === 'Altın'
            ? 1
            : fund.category === 'Değişken'
              ? 0.72
              : 0.28;
        const drift = fund.dailyReturn * 0.006;
        const randomShock = (Math.random() - 0.48) * 0.13 * categoryVolatility * multiplier;
        const priceMovePercent = drift + randomShock;
        const nextPrice = Math.max(0.0001, fund.price * (1 + priceMovePercent / 100));
        const nextDailyReturn = this.clamp(
          fund.dailyReturn + randomShock * 0.48,
          -4.95,
          4.95,
        );

        return {
          ...fund,
          price: Number(nextPrice.toFixed(6)),
          dailyReturn: Number(nextDailyReturn.toFixed(2)),
          weeklyReturn: Number((fund.weeklyReturn + randomShock * 0.21).toFixed(2)),
          monthlyReturn: Number((fund.monthlyReturn + randomShock * 0.09).toFixed(2)),
          assets: Math.max(1_000_000, fund.assets * (1 + priceMovePercent / 130)),
          sparkline: [...fund.sparkline.slice(-17), Number(nextPrice.toFixed(6))],
          updatedAt: timestamp,
        };
      }),
    );

    this.lastTickAt.set(timestamp);
    this.tickCount.update((count) => count + 1);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  private cloneFund(fund: Fund): Fund {
    return { ...fund, sparkline: [...fund.sparkline] };
  }
}
