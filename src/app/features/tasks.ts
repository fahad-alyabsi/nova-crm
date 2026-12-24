import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { Row, Store } from '../core/store';
@Component({ imports: [ReactiveFormsModule, DialogModule], template: `
<div class="bar-top"><div class="crumb">Workspace / <b>Team Board</b></div>
  <div class="tabs">@for (v of views; track v[0]) { <button [class.on]="view() === v[0]" (click)="view.set(v[0])"><i class="pi {{ v[1] }}"></i> {{ v[0] }}</button> }</div>
  <span></span><button class="primary" (click)="edit()"><i class="pi pi-plus"></i> New Task</button>
  <button class="icon" aria-label="Deadlines" (click)="banner.set(!banner())"><i class="pi pi-bell"></i></button>
  <div class="avatars">@for (n of ['Mia Wong','Omar Said','Liam Chen']; track n) { <i [style.background]="color(n)" [title]="n">{{ initials(n) }}</i> }</div></div>
<div class="hero">
  <div class="panel">Workspace<input class="search" placeholder="Search tasks, tags, members…" aria-label="Search" (input)="q.set($any($event.target).value.toLowerCase())"></div>
  @if (banner()) { <div class="panel"><div class="row"><span><i class="pi pi-calendar"></i> Upcoming deadlines</span><button class="icon" aria-label="Close" (click)="banner.set(false)">✕</button></div>
    <div class="chips">@for (t of upcoming(); track t.id) { <button class="chip" (click)="edit(t)">{{ t['name'] }} • {{ day(t) }}</button> }</div></div> }
</div>
@switch (view()) {
  @case ('Board') { <div class="cols">@for (c of cols; track c) {
    <section (dragover)="$event.preventDefault()" (drop)="drop(c)">
      <div class="row"><h2>{{ c }} <em>{{ of(c).length }}</em></h2><span>
        <button class="icon" [attr.aria-label]="'Add to ' + c" (click)="edit(undefined, c)"><i class="pi pi-plus"></i></button>
        <button class="icon" title="Sort by due date" aria-label="Sort by due date" (click)="sorted.set(!sorted())"><i class="pi pi-ellipsis-v"></i></button></span></div>
      @for (t of of(c); track t.id) { <button class="task" draggable="true" (dragstart)="dragged = t" (click)="edit(t)">
        <span class="title">{{ t['name'] }}</span>
        <span class="chips">@for (g of list(t['tags']); track g) { <em class="tag" [style.color]="color(g)">{{ g }}</em> }</span>
        <span class="row"><em class="tag" [class.green]="c === 'Done'"><i class="pi" [class.pi-calendar]="c !== 'Done'" [class.pi-check-circle]="c === 'Done'"></i> {{ day(t) }}</em>
          <span class="avatars">@for (n of list(t['people']); track n) { <i [style.background]="color(n)" [title]="n">{{ initials(n) }}</i> }</span></span>
        @if (+t['total'] || +t['comments'] || t['priority'] === 'High') { <span class="row">
          @if (+t['total']) { <small>{{ t['done'] }}/{{ t['total'] }}</small><span class="track"><i [style.width.%]="+t['done'] / +t['total'] * 100"></i></span> }
          @if (+t['comments']) { <small><i class="pi pi-comment"></i> {{ t['comments'] }}</small> }
          @if (t['priority'] === 'High') { <em class="tag high">High</em> }</span> }
      </button> }
    </section> }</div> }
  @case ('Activity') { <div class="panel">@for (l of store.log(); track $index) { <p>{{ l }}</p> } @empty { <p>No changes yet this session.</p> }</div> }
  @default { <div class="panel">@for (t of view() === 'Timeline' ? byDate() : shown(); track t.id) {
    <button class="line" (click)="edit(t)"><b>{{ day(t) }}</b><span>{{ t['name'] }}</span><small>{{ t['status'] }}</small></button> } @empty { <p>No tasks match.</p> }</div> }
}
<p-dialog header="Task" [visible]="open()" (visibleChange)="open.set($event)" [modal]="true" [style]="{width:'min(28rem, 95vw)'}">
  <form [formGroup]="form" (ngSubmit)="save()">
    <label>Title<input class="search" formControlName="name"></label>
    <label>Status<select class="search" formControlName="status">@for (c of cols; track c) { <option>{{ c }}</option> }</select></label>
    <label>Due date<input class="search" type="date" formControlName="due"></label>
    <label>Priority<select class="search" formControlName="priority"><option>Normal</option><option>High</option></select></label>
    <label>Tags (comma separated)<input class="search" formControlName="tags"></label>
    <label>Assignees (comma separated)<input class="search" formControlName="people"></label>
    <div class="row"><button class="primary" type="submit" [disabled]="form.invalid">Save task</button>
      @if (current) { <button type="button" class="icon danger" (click)="remove()">Delete task</button> }</div>
  </form></p-dialog>` })
export default class Tasks {
  store = inject(Store);
  cols = ['To do', 'In progress', 'Done'];
  views = [['Board','pi-objects-column'], ['List','pi-list'], ['Timeline','pi-align-left'], ['Activity','pi-wave-pulse']];
  view = signal('Board'); q = signal(''); banner = signal(true); sorted = signal(false); open = signal(false);
  current?: Row; dragged?: Row; form = this.make();
  shown = computed(() => this.store.data()['tasks'].filter(t => `${t['name']} ${t['tags']} ${t['people']}`.toLowerCase().includes(this.q())));
  byDate = computed(() => [...this.shown()].sort((a, b) => String(a['due']).localeCompare(String(b['due']))));
  upcoming = computed(() => this.byDate().filter(t => t['status'] !== 'Done').slice(0, 3));
  of(c: string) { return (this.sorted() ? this.byDate() : this.shown()).filter(t => t['status'] === c); }
  list(v: string | number) { return String(v).split(',').map(x => x.trim()).filter(Boolean); }
  initials(n: string) { return n.split(' ').map(x => x[0]).join('').slice(0, 2); }
  color(s: string) { return ['#9A91FB','#57C3FF','#FDB52A','#6C72FF','#3ecf8e'][[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 5]; }
  day(t: Row) { return new Date(t['due'] + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  private make(t?: Row, status = 'To do') {
    const c = (k: string, d = '') => new FormControl(String(t?.[k] ?? d), { nonNullable: true });
    const f = new FormGroup({ name: c('name'), status: c('status', status), due: c('due'), priority: c('priority', 'Normal'), tags: c('tags'), people: c('people', 'Alex Rivera') });
    f.controls.name.addValidators(Validators.required); f.controls.due.addValidators(Validators.required);
    f.controls.name.updateValueAndValidity(); f.controls.due.updateValueAndValidity();
    return f;
  }
  edit(t?: Row, status?: string) { this.current = t; this.form = this.make(t, status); this.open.set(true); }
  save() { this.store.save('tasks', { done: 0, total: 0, comments: 0, ...this.current, ...this.form.getRawValue(), id: this.current?.id ?? 0 } as Row); this.open.set(false); }
  remove() { if (this.current) this.store.remove('tasks', this.current.id); this.open.set(false); }
  drop(status: string) { if (this.dragged) this.store.save('tasks', { ...this.dragged, status }); this.dragged = undefined; }
}
