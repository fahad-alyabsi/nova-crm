import { Component, computed, inject } from '@angular/core';
import { STAGES, Store } from '../core/store';
@Component({ template: `
  <h1>Dashboard</h1>
  <div class="stats">@for (s of stats(); track s[0]) { <div class="card">{{ s[0] }}<strong>{{ s[1] }}</strong></div> }</div>
  <div class="card"><h3>Pipeline by stage (USD)</h3>
    @for (p of pipeline(); track p.stage) { <div class="bar"><span>{{ p.stage }}</span><i [style.width.%]="p.pct"></i>{{ p.total }}</div> }</div>` })
export default class Dashboard {
  private data = inject(Store).data;
  pipeline = computed(() => {
    const t = STAGES.map(stage => ({ stage, total: this.data()['deals'].filter(d => d['stage'] === stage).reduce((a, d) => a + +d['value'], 0) }));
    const max = Math.max(1, ...t.map(x => x.total));
    return t.map(x => ({ ...x, pct: x.total / max * 60 }));
  });
  stats = computed(() => {
    const deals = this.data()['deals'], won = deals.filter(d => d['stage'] === 'Won'), closed = deals.filter(d => ['Won','Lost'].includes(String(d['stage'])));
    return [['Won revenue (USD)', won.reduce((a, d) => a + +d['value'], 0)], ['Companies', this.data()['companies'].length],
      ['Active deals', deals.length - closed.length], ['Win rate', closed.length ? Math.round(won.length / closed.length * 100) + '%' : 'n/a']];
  });
}
