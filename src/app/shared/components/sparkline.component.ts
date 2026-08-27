import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sparkline',
  standalone: true,
  template: `
    <svg
      viewBox="0 0 300 100"
      preserveAspectRatio="none"
      role="img"
      [attr.aria-label]="trendUp ? 'Yükselen fiyat grafiği' : 'Düşen fiyat grafiği'"
      [style.--chart-color]="color"
    >
      <defs>
        <linearGradient [attr.id]="gradientId" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" [attr.stop-color]="color" stop-opacity="0.3" />
          <stop offset="100%" [attr.stop-color]="color" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path class="area" [attr.d]="areaPath" [attr.fill]="'url(#' + gradientId + ')'" />
      <path class="line" [attr.d]="linePath" />
      <circle [attr.cx]="lastPoint.x" [attr.cy]="lastPoint.y" r="3.6" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 32px;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    .line {
      fill: none;
      stroke: var(--chart-color, #7769ff);
      stroke-width: 2.6;
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }

    circle {
      fill: var(--chart-color, #7769ff);
      stroke: rgba(255, 255, 255, 0.75);
      stroke-width: 1.2;
      vector-effect: non-scaling-stroke;
    }
  `,
})
export class SparklineComponent {
  @Input({ required: true }) values: number[] = [];
  @Input() color = '#7769ff';
  @Input() gradientId = `spark-${Math.random().toString(36).slice(2)}`;

  get trendUp(): boolean {
    return (this.values.at(-1) ?? 0) >= (this.values[0] ?? 0);
  }

  get linePath(): string {
    const points = this.normalizedPoints;
    if (!points.length) {
      return '';
    }
    return points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
  }

  get areaPath(): string {
    const line = this.linePath;
    return line ? `${line} L 300 100 L 0 100 Z` : '';
  }

  get lastPoint(): { x: number; y: number } {
    return this.normalizedPoints.at(-1) ?? { x: 0, y: 50 };
  }

  private get normalizedPoints(): Array<{ x: number; y: number }> {
    if (this.values.length < 2) {
      return [];
    }

    const min = Math.min(...this.values);
    const max = Math.max(...this.values);
    const range = max - min || 1;

    return this.values.map((value, index) => ({
      x: Number(((index / (this.values.length - 1)) * 300).toFixed(2)),
      y: Number((88 - ((value - min) / range) * 76).toFixed(2)),
    }));
  }
}
