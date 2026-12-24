import { Injectable, signal } from '@angular/core';
export type Row = Record<string, string | number> & { id: number };
export interface Field { key: string; label: string; type?: 'email' | 'number' | 'select'; options?: string[] }
export const STAGES = ['Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
const f = (key: string, label: string, type?: Field['type'], options?: string[]): Field => ({ key, label, type, options });
export const SCHEMA: Record<string, Field[]> = {
  leads: [f('name','Name'), f('email','Email','email'), f('company','Company'), f('source','Source','select',['Website','Referral','Event','Cold call']), f('status','Status','select',['New','Contacted','Qualified','Converted']), f('score','Score','number'), f('owner','Owner')],
  contacts: [f('name','Name'), f('email','Email','email'), f('company','Company'), f('owner','Owner')],
  companies: [f('name','Name'), f('industry','Industry'), f('size','Employees','number'), f('revenue','Revenue (USD)','number'), f('owner','Owner')],
  products: [f('name','Name'), f('category','Category'), f('price','Price (USD)','number'), f('stock','Stock','select',['In stock','Low','Out'])],
  deals: [f('name','Deal'), f('company','Company'), f('value','Value (USD)','number'), f('stage','Stage','select',STAGES), f('close','Close date (YYYY-MM-DD)'), f('owner','Owner')],
};
SCHEMA['projects'] = [f('name','Project'), f('company','Company'), f('status','Status','select',['Planned','Active','Complete']), f('owner','Owner')];
SCHEMA['team'] = [f('name','Name'), f('email','Email','email'), f('role','Role','select',['Admin','Manager','Sales']), f('department','Department')];
const task = (v: (string|number)[], i: number): Row => Object.assign({ id: i + 1 }, ...['name','status','tags','due','people','done','total','comments','priority'].map((k, j) => ({ [k]: v[j] })));
const seed: Record<string, Row[]> = {
  tasks: [
    ['Revamp Landing Page Hero','To do','Design, Marketing','2026-10-24','Mia Wong, Sara Haddad',2,5,0,'High'],
    ['Refactor Authentication Middleware','To do','Backend','2026-10-26','Sara Haddad',0,0,3,'Normal'],
    ['Dark Mode Accessibility Review','To do','UI/UX, QA','2026-10-28','Mia Wong, Nora Ali',0,0,0,'Normal'],
    ['Competitor Pricing Matrix','To do','Product','2026-11-02','Omar Said',0,0,0,'Normal'],
    ['Nova Design System v2.0','In progress','Design System','2026-10-23','Alex Rivera, Omar Said, Liam Chen',4,6,1,'Normal'],
    ['Stripe Billing Integration','In progress','Engineering, API','2026-10-25','Omar Said',1,2,0,'Normal'],
    ['User Onboarding Flow Redesign','In progress','UX, Product','2026-10-27','Mia Wong, Liam Chen',0,0,0,'Normal'],
    ['CI/CD Pipeline Setup','Done','DevOps','2026-10-23','Liam Chen',0,0,0,'Normal'],
    ['Mobile App Wireframes v1','Done','Mobile','2026-10-21','Mia Wong, Sara Haddad',0,0,0,'Normal'],
    ['Q3 Team Retrospective','Done','Management','2026-10-20','Alex Rivera',0,0,0,'Normal']].map(task),
  projects: [['Orbit rollout','Orbit','Active','Nora']].map((v,i) => row('projects',v,i)),
  team: [['Alex Rivera','alex@nova.example','Admin','Product'], ['Nora Ali','nora@nova.example','Manager','Sales']].map((v,i) => row('team',v,i)),
  leads: [['Sara Haddad','sara@orbit.example','Orbit','Website','New',72,'Omar'], ['Liam Chen','liam@vertex.example','Vertex','Referral','Qualified',88,'Nora'], ['Maya Ali','maya@dune.example','Dune Labs','Event','Contacted',55,'Omar']].map((v,i) => row('leads',v,i)),
  contacts: [['Huda Saleh','huda@orbit.example','Orbit','Nora']].map((v,i) => row('contacts',v,i)),
  companies: [['Orbit','Software',120,2400000,'Nora'], ['Vertex','Logistics',450,9800000,'Omar']].map((v,i) => row('companies',v,i)),
  products: [['CRM license','Software',49,'In stock'], ['Onboarding','Service',1500,'In stock']].map((v,i) => row('products',v,i)),
  deals: [['Orbit rollout','Orbit',24000,'Proposal','2027-01-15','Nora'], ['Vertex renewal','Vertex',61000,'Won','2026-12-10','Omar'], ['Dune pilot','Dune Labs',8000,'Qualified','2027-02-01','Omar']].map((v,i) => row('deals',v,i)),
};
function row(k: string, v: (string|number)[], i: number): Row {
  return Object.assign({ id: i + 1 }, ...SCHEMA[k].map((x, j) => ({ [x.key]: v[j] })));
}
/** Data access layer: replace the bodies with HttpClient calls for a REST API. */
@Injectable({ providedIn: 'root' })
export class Store {
  readonly data = signal<Record<string, Row[]>>(this.load());
  private load() { try { return { ...seed, ...JSON.parse(localStorage.getItem('nova') ?? '{}') } as Record<string, Row[]>; } catch { return seed; } }
  readonly log = signal<string[]>([]);
  private set(k: string, rows: Row[]) {
    this.log.update(l => [`${new Date().toLocaleTimeString()}: ${k} updated`, ...l]);
    this.data.update(d => ({ ...d, [k]: rows }));
    localStorage.setItem('nova', JSON.stringify(this.data()));
  }
  save(k: string, item: Row) {
    const rows = this.data()[k];
    this.set(k, item.id ? rows.map(r => r.id === item.id ? item : r) : [...rows, { ...item, id: Date.now() }]);
  }
  remove(k: string, id: number) { this.set(k, this.data()[k].filter(r => r.id !== id)); }
  convert(lead: Row) {
    this.save('contacts', { id: 0, name: lead['name'], email: lead['email'], company: lead['company'], owner: lead['owner'] });
    this.save('leads', { ...lead, status: 'Converted' });
  }
}
