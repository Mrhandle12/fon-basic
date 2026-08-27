import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  alarmOutline,
  analyticsOutline,
  arrowBack,
  arrowDown,
  arrowForward,
  arrowUp,
  barChartOutline,
  cameraOutline,
  checkmarkCircle,
  chevronForward,
  close,
  compassOutline,
  createOutline,
  flashOutline,
  homeOutline,
  informationCircleOutline,
  imageOutline,
  notifications,
  notificationsOutline,
  optionsOutline,
  refreshOutline,
  removeCircleOutline,
  searchOutline,
  settingsOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  star,
  starOutline,
  swapVerticalOutline,
  timeOutline,
  trashOutline,
  trendingDown,
  trendingUp,
  walletOutline,
} from 'ionicons/icons';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
  template: '<ion-app><ion-router-outlet /></ion-app>',
})
export class AppComponent {
  private readonly notificationsService = inject(NotificationService);

  constructor() {
    addIcons({
      addCircleOutline,
      alarmOutline,
      analyticsOutline,
      arrowBack,
      arrowDown,
      arrowForward,
      arrowUp,
      barChartOutline,
      cameraOutline,
      checkmarkCircle,
      chevronForward,
      close,
      compassOutline,
      createOutline,
      flashOutline,
      homeOutline,
      informationCircleOutline,
      imageOutline,
      notifications,
      notificationsOutline,
      optionsOutline,
      refreshOutline,
      removeCircleOutline,
      searchOutline,
      settingsOutline,
      shieldCheckmarkOutline,
      sparklesOutline,
      star,
      starOutline,
      swapVerticalOutline,
      timeOutline,
      trashOutline,
      trendingDown,
      trendingUp,
      walletOutline,
    });

    void this.notificationsService.initialize();
  }
}
