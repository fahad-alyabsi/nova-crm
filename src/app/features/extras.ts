import { Component, computed, inject, input } from '@angular/core';
import { Store } from '../core/store';
@Component({ template: `<h1>{{ page() }}</h1>
@switch (page()) {
  @case ('calendar') { <p>Task due dates, October 2026</p><div class="month">@for (d of days; track d) { <div class="panel"><b>{{ d }}</b>@for (t of on(d); track t.id) { <small>{{ t['name'] }}</small> }</div> }</div> }
  @case ('analytics') { <div class="panel">@for (b of bars(); track b[0]) { <p class="row"><span>{{ b[0] }} tasks</span><span class="track"><i [style.width.%]="b[1] / total() * 100"></i></span>{{ b[1] }}</p> }</div> }
}` })
export default class Extras {
  page = input.required<string>();
  private data = inject(Store).data;
  days = Array.from({ length: 31 }, (_, i) => i + 1);
  total = computed(() => this.data()['tasks'].length || 1);
  bars = computed(() => ['To do','In progress','Done'].map(s => [s, this.data()['tasks'].filter(t => t['status'] === s).length] as const));
  on(d: number) { return this.data()['tasks'].filter(t => t['due'] === `2026-10-${String(d).padStart(2, '0')}`); }
}
