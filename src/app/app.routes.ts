import { Routes } from '@angular/router';
const crud = () => import('./features/crud');
export const routes: Routes = [
  { path: 'dashboard', loadComponent: () => import('./features/dashboard') },
  ...['leads','contacts','companies','deals','products','projects','team'].map(kind => ({ path: kind, loadComponent: crud, data: { kind } })),
  { path: 'tasks', loadComponent: () => import('./features/tasks') },
  ...['calendar','analytics'].map(page => ({ path: page, loadComponent: () => import('./features/extras'), data: { page } })),
  { path: '**', redirectTo: 'tasks' } ];
