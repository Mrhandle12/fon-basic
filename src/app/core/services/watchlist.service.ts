import { computed, Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'pusula-watchlist';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly selectedCodes = signal<Set<string>>(new Set(this.loadCodes()));

  readonly codes = computed(() => [...this.selectedCodes()]);

  isSelected(code: string): boolean {
    return this.selectedCodes().has(code);
  }

  toggle(code: string): boolean {
    const next = new Set(this.selectedCodes());
    const selected = !next.has(code);

    if (selected) {
      next.add(code);
    } else {
      next.delete(code);
    }

    this.selectedCodes.set(next);
    this.persist(next);
    return selected;
  }

  private loadCodes(): string[] {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value ? (JSON.parse(value) as string[]) : ['AFA', 'TI2', 'MAC', 'KZL'];
    } catch {
      return ['AFA', 'TI2', 'MAC', 'KZL'];
    }
  }

  private persist(codes: Set<string>): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...codes]));
    } catch {
      // Depolama kapalıysa takip listesi mevcut oturumda çalışmaya devam eder.
    }
  }
}
