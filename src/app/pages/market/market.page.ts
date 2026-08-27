import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToast,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { PORTFOLIO_POSITIONS } from '../../core/data/funds';
import { FundSimulatorService } from '../../core/services/fund-simulator.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import {
  formatCurrency,
  formatFundPrice,
  formatReturn,
  returnTone,
} from '../../core/utils/formatters';
import { ReturnPillComponent } from '../../shared/components/return-pill.component';
import { SparklineComponent } from '../../shared/components/sparkline.component';

@Component({
  selector: 'app-market',
  standalone: true,
  imports: [
    IonAvatar,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonRefresher,
    IonRefresherContent,
    IonTitle,
    IonToast,
    IonToolbar,
    ReturnPillComponent,
    SparklineComponent,
  ],
  templateUrl: './market.page.html',
  styleUrl: './market.page.scss',
})
export class MarketPage {
  private readonly simulator = inject(FundSimulatorService);
  private readonly watchlistService = inject(WatchlistService);
  private readonly router = inject(Router);

  readonly funds = this.simulator.funds;
  readonly lastTickAt = this.simulator.lastTickAt;
  readonly toastOpen = signal(false);

  readonly watchlist = computed(() => {
    const codes = this.watchlistService.codes();
    return this.funds().filter((fund) => codes.includes(fund.code));
  });

  readonly positions = computed(() =>
    PORTFOLIO_POSITIONS.map((position) => ({
      ...position,
      fund: this.funds().find((fund) => fund.code === position.code),
    })).filter((position) => position.fund !== undefined),
  );

  readonly portfolioValue = computed(() =>
    this.positions().reduce((sum, position) => sum + position.units * position.fund!.price, 0),
  );

  readonly dailyProfit = computed(() =>
    this.positions().reduce((sum, position) => {
      const currentValue = position.units * position.fund!.price;
      return sum + currentValue * (position.fund!.dailyReturn / 100);
    }, 0),
  );

  readonly portfolioReturn = computed(() => {
    const value = this.portfolioValue();
    return value ? (this.dailyProfit() / value) * 100 : 0;
  });

  readonly leaders = computed(() =>
    [...this.funds()].sort((a, b) => b.dailyReturn - a.dailyReturn).slice(0, 3),
  );

  formatCurrency = formatCurrency;
  formatFundPrice = formatFundPrice;
  formatReturn = formatReturn;
  returnTone = returnTone;

  openFund(code: string): void {
    void this.router.navigate(['/fund', code]);
  }

  openAlerts(): void {
    void this.router.navigate(['/alerts']);
  }

  openFundSearch(): void {
    void this.router.navigate(['/discover']);
  }

  handleRefresh(event: RefresherCustomEvent): void {
    setTimeout(() => {
      this.simulator.refreshNow();
      event.target.complete();
      this.toastOpen.set(true);
    }, 550);
  }
}
