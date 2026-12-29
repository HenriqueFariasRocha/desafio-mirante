import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { EventoListComponent } from './pages/evento-list/evento-list.component';
import { EventoFormComponent } from './pages/evento-form/evento-form.component';
import { EventoDetailComponent } from './pages/evento-detail/evento-detail.component';

const routes: Routes = [
  { path: '', component: EventoListComponent },
  { path: 'new', component: EventoFormComponent },
  { path: ':id/edit', component: EventoFormComponent },
  { path: ':id', component: EventoDetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EventosRoutingModule { }
