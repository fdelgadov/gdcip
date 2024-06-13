import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CategoriaComponent } from './categoria/categoria.component';

const routes: Routes = [
  { path: 'categoria', component: CategoriaComponent},
  { path: '', redirectTo: '/categoria', pathMatch: 'full'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
