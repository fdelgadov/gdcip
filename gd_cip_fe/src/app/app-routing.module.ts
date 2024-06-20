import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MisCampeonatosComponent } from './mis-campeonatos/mis-campeonatos.component';

const routes: Routes = [
  {path: 'mis-campeonatos', component: MisCampeonatosComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
