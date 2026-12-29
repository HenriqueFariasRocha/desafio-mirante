import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { EventosRoutingModule } from './eventos-routing.module';
import { EventoListComponent } from './pages/evento-list/evento-list.component';
import { EventoFormComponent } from './pages/evento-form/evento-form.component';
import { EventoDetailComponent } from './pages/evento-detail/evento-detail.component';


@NgModule({
  declarations: [
    EventoListComponent,
    EventoFormComponent,
    EventoDetailComponent
  ],
  imports: [
    CommonModule,
    SharedModule,
    EventosRoutingModule
  ]
})
export class EventosModule { }
