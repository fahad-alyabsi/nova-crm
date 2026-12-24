import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Table, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Row, SCHEMA, STAGES, Store } from '../core/store';
@Component({
  imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule],
  template: `
  <header><h1>{{ kind() }}</h1><span>
    @if (kind() === 'deals') { <p-button [label]="board() ? 'Table' : 'Board'" severity="secondary" (onClick)="board.set(!board())" /> }
    <p-button label="Export CSV" severity="secondary" (onClick)="table()?.exportCSV()" [disabled]="board()" />
    <p-button label="Add" icon="pi pi-plus" (onClick)="edit()" /></span></header>
  @if (board()) {
    <div class="board">@for (s of stages; track s) {
      <section (dragover)="$event.preventDefault()" (drop)="drop(s)"><h3>{{ s }}</h3>
        @for (d of rows(); track d.id) { @if (d['stage'] === s) {
          <button class="card" draggable="true" (dragstart)="dragged = d" (click)="edit(d)"><b>{{ d['name'] }}</b><br>{{ d['value'] }} USD</button> } }
      </section> }</div>
  } @else {
    <input pInputText placeholder="Search" aria-label="Search" (input)="dt.filterGlobal($any($event.target).value, 'contains')">
    <p-table #dt [value]="rows()" [columns]="columns()" [paginator]="true" [rows]="10" [globalFilterFields]="keys()" [exportFilename]="kind()" responsiveLayout="scroll">
      <ng-template #header><tr>@for (c of fields(); track c.key) { <th [pSortableColumn]="c.key">{{ c.label }} <p-sortIcon [field]="c.key" /></th> }<th>Actions</th></tr></ng-template>
      <ng-template #body let-r><tr>@for (c of fields(); track c.key) { <td>{{ r[c.key] }}</td> }<td>
        <p-button icon="pi pi-pencil" [text]="true" ariaLabel="Edit" (onClick)="edit(r)" />
        <p-button icon="pi pi-trash" [text]="true" severity="danger" ariaLabel="Delete" (onClick)="remove(r)" />
        @if (kind() === 'leads' && r.status !== 'Converted') { <p-button label="Convert" [text]="true" (onClick)="convert(r)" /> }
      </td></tr></ng-template>
      <ng-template #emptymessage><tr><td colspan="8">No records found. Add one or change your search.</td></tr></ng-template>
    </p-table> }
  <p-dialog header="Record details" [visible]="open()" (visibleChange)="open.set($event)" [modal]="true" [style]="{width:'min(28rem, 95vw)'}">
    @if (open()) { <form [formGroup]="form" (ngSubmit)="save()">
      @for (c of fields(); track c.key) { <label>{{ c.label }}
        @if (c.options) { <p-select [formControlName]="c.key" [options]="c.options" appendTo="body" /> }
        @else { <input pInputText [type]="c.type ?? 'text'" [formControlName]="c.key"> }
        @if (form.controls[c.key].touched && form.controls[c.key].invalid) { <small>Enter a valid {{ c.label }}.</small> }
      </label> }
      <p-button type="submit" label="Save" /></form> }
  </p-dialog>`,
})
export default class Crud {
  kind = input.required<string>();
  private store = inject(Store); private toast = inject(MessageService); private confirm = inject(ConfirmationService);
  table = viewChild<Table>('dt');
  stages = STAGES; open = signal(false); board = signal(false); dragged?: Row;
  fields = computed(() => SCHEMA[this.kind()]);
  keys = computed(() => this.fields().map(f => f.key));
  columns = computed(() => this.fields().map(f => ({ field: f.key, header: f.label })));
  rows = computed(() => [...this.store.data()[this.kind()]]);
  form = new FormGroup<Record<string, FormControl>>({}); private id = 0;
  edit(r?: Row) {
    this.id = r?.id ?? 0;
    this.form = new FormGroup(Object.fromEntries(this.fields().map(f => [f.key, new FormControl(r?.[f.key] ?? '',
      [Validators.required, ...(f.type === 'email' ? [Validators.email] : []), ...(f.type === 'number' ? [Validators.min(0)] : [])])])));
    this.open.set(true);
  }
  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.store.save(this.kind(), { ...this.form.value, id: this.id } as Row);
    this.open.set(false); this.done('Saved');
  }
  remove(r: Row) { this.confirm.confirm({ message: `Delete ${r['name']}?`, accept: () => { this.store.remove(this.kind(), r.id); this.done('Deleted'); } }); }
  convert(r: Row) { this.store.convert(r); this.done('Lead converted to contact'); }
  drop(stage: string) { if (this.dragged) { this.store.save('deals', { ...this.dragged, stage }); this.dragged = undefined; this.done('Stage updated'); } }
  private done(summary: string) { this.toast.add({ severity: 'success', summary }); }
}
