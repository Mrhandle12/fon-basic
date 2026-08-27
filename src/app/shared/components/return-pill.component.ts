import { Component, Input } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { formatReturn } from '../../core/utils/formatters';

@Component({
  selector: 'app-return-pill',
  standalone: true,
  imports: [IonIcon],
  template: `
    <span class="return-pill" [class.return-pill--up]="value >= 0" [class.return-pill--down]="value < 0">
      <ion-icon [name]="value >= 0 ? 'arrow-up' : 'arrow-down'" aria-hidden="true" />
      {{ formattedValue }}
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .return-pill {
      min-height: 26px;
      padding: 5px 8px;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      border-radius: 9px;
      font-size: 0.74rem;
      font-weight: 750;
      letter-spacing: -0.01em;
      white-space: nowrap;
    }

    .return-pill--up {
      color: var(--app-positive);
      background: rgba(52, 217, 168, 0.1);
    }

    .return-pill--down {
      color: var(--app-negative);
      background: rgba(255, 113, 136, 0.1);
    }

    ion-icon {
      font-size: 0.72rem;
    }
  `,
})
export class ReturnPillComponent {
  @Input({ required: true }) value = 0;

  get formattedValue(): string {
    return formatReturn(this.value);
  }
}
