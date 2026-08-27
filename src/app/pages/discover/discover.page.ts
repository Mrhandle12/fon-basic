import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Fund, FundCategory, ReturnPeriod } from '../../core/models/fund.model';
import { FundSimulatorService } from '../../core/services/fund-simulator.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import {
  formatFundPrice,
  formatReturn,
  returnTone,
} from '../../core/utils/formatters';
import { SparklineComponent } from '../../shared/components/sparkline.component';

type CategoryFilter = FundCategory | 'Tümü';

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [
    IonButton,
    IonButtons,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonLabel,
    IonList,
    IonNote,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToast,
    IonToolbar,
    SparklineComponent,
  ],
  templateUrl: './discover.page.html',
  styleUrl: './discover.page.scss',
})
export class DiscoverPage {
  private readonly simulator = inject(FundSimulatorService);
  private readonly watchlist = inject(WatchlistService);
  private readonly router = inject(Router);

  readonly categories: CategoryFilter[] = [
    'Tümü',
    'Hisse Senedi',
    'Değişken',
    'Altın',
    'Para Piyasası',
    'Borçlanma',
  ];
  readonly query = signal('');
  readonly selectedCategory = signal<CategoryFilter>('Tümü');
  readonly selectedPeriod = signal<ReturnPeriod>('dailyReturn');
  readonly toastOpen = signal(false);
  readonly toastMessage = signal('');

  readonly filteredFunds = computed(() => {
    const query = this.query().trim();
    const category = this.selectedCategory();
    const period = this.selectedPeriod();

    return [...this.simulator.funds()]
      .filter((fund) => category === 'Tümü' || fund.category === category)
      .filter((fund) => !query || this.matchesSearch(fund, query))
      .sort((a, b) => b[period] - a[period]);
  });

  formatFundPrice = formatFundPrice;
  formatReturn = formatReturn;
  returnTone = returnTone;

  setQuery(value: string | null | undefined): void {
    this.query.set(value ?? '');
  }

  setCategory(category: CategoryFilter): void {
    this.selectedCategory.set(category);
  }

  setPeriod(value: string | number | undefined): void {
    if (value === 'dailyReturn' || value === 'weeklyReturn' || value === 'monthlyReturn') {
      this.selectedPeriod.set(value);
    }
  }

  openFund(code: string): void {
    void this.router.navigate(['/fund', code]);
  }

  toggleFavorite(code: string, slidingItem: IonItemSliding): void {
    const selected = this.watchlist.toggle(code);
    this.toastMessage.set(selected ? `${code} takip listene eklendi` : `${code} takipten çıkarıldı`);
    this.toastOpen.set(true);
    void slidingItem.close();
  }

  isFavorite(code: string): boolean {
    return this.watchlist.isSelected(code);
  }

  private matchesSearch(fund: Fund, query: string): boolean {
    const normalizedQuery = this.normalize(query);
    const compactQuery = normalizedQuery.replaceAll(' ', '');

    if (this.normalize(fund.code).startsWith(compactQuery)) {
      return true;
    }

    const queryTokens = normalizedQuery.split(' ').filter(Boolean);
    const searchableWords = this.normalize(`${fund.name} ${fund.company}`)
      .split(' ')
      .filter(Boolean);

    return queryTokens.every((token) =>
      searchableWords.some((word) =>
        token.length <= 2 ? word === token : word.startsWith(token),
      ),
    );
  }

  private normalize(value: string): string {
    return value
      .toLocaleLowerCase('tr-TR')
      .normalize('NFKD')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }
}
