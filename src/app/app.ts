import { Component, effect, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
@Component({ selector: 'app-root', imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastModule, ConfirmDialogModule],
  template: `
  <nav [class.closed]="!menu()"><b class="logo"><i></i>Nova CRM</b>
    @for (l of links; track l[0]) { @if (l[0] === 'leads') { <small>CRM</small> }
      <a [routerLink]="l[0]" routerLinkActive="on"><i class="pi {{ l[1] }}"></i>{{ ar() ? l[3] : l[2] }}</a> }
    <div class="foot">
      <button (click)="ar.set(!ar())"><i class="pi pi-globe"></i>{{ ar() ? 'English' : 'العربية' }}</button>
      <button (click)="dark.set(!dark())"><i class="pi" [class.pi-sun]="dark()" [class.pi-moon]="!dark()"></i>{{ dark() ? (ar() ? 'الوضع الفاتح' : 'Light mode') : (ar() ? 'الوضع الداكن' : 'Dark mode') }}</button>
      <span><i class="pi pi-user"></i>Alex Rivera</span></div></nav>
  <div class="main"><button class="icon burger" (click)="menu.set(!menu())" aria-label="Toggle menu"><i class="pi pi-bars"></i></button><main><router-outlet /></main></div><p-toast /><p-confirmdialog />` })
export class App {
  links = [['dashboard','pi-home','Dashboard','لوحة التحكم'], ['tasks','pi-check-square','Tasks','المهام'], ['projects','pi-folder','Projects','المشاريع'], ['team','pi-users','Team','الفريق'], ['calendar','pi-calendar','Calendar','التقويم'], ['analytics','pi-chart-bar','Analytics','التحليلات'], ['leads','pi-filter','Leads','العملاء المحتملون'], ['contacts','pi-id-card','Contacts','جهات الاتصال'], ['companies','pi-building','Companies','الشركات'], ['products','pi-box','Products','المنتجات']];
  menu = signal(innerWidth > 700); dark = signal(localStorage.getItem('theme') !== 'light'); ar = signal(localStorage.getItem('ar') === '1');
  constructor() {
    effect(() => {
    const el = document.documentElement;
    el.classList.toggle('dark', this.dark()); el.dir = this.ar() ? 'rtl' : 'ltr';
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light'); localStorage.setItem('ar', this.ar() ? '1' : '0');
  }); }
}
