// Polyfill cho sockjs-client: thư viện này dùng biến 'global' của Node.js
// nhưng trình duyệt (Angular với esbuild) không có->phải map nó về window
(window as any).global = window;

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));

