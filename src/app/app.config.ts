import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { MessageService, ConfirmationService } from 'primeng/api';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { routes } from './app.routes';
const shades = Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(n =>
  [n, n === 500 ? '#6C72FF' : `color-mix(in srgb, #6C72FF, ${n < 500 ? 'white ' + (500 - n) / 5 : 'black ' + (n - 500) / 6}%)`]));
export const appConfig: ApplicationConfig = { providers: [
  provideRouter(routes, withComponentInputBinding(), withHashLocation()),
  providePrimeNG({ theme: { preset: definePreset(Aura, { semantic: { primary: shades } }), options: { darkModeSelector: '.dark' } } }),
  MessageService, ConfirmationService ] };
