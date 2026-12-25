// Entry point for the hosted demo. Differs from ufund-ui/src/main.ts only in the
// hash routes (GitHub Pages has no rewrites) and the in-browser API.
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { demoApi } from './demo-api';

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes, withHashLocation()), provideHttpClient(withInterceptors([demoApi]))],
}).catch((err) => console.error(err));
