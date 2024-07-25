import { Component } from '@angular/core';
import { EquipoService } from '../services/equipo.service';

interface Equipo {
  id?: number,
  email: string,
  nombre: string,
  entrenador: string,
  grupoId: number,
  campeonatoId: number
}

export class Comentario {
  constructor(
    public nombre: string,
    public textoComentario: string,
    public fecha: string
  ) {}
}

@Component({
  selector: 'app-inicio-menu2',
  templateUrl: './inicio-menu2.component.html',
  styleUrls: ['./inicio-menu2.component.css']
})
export class InicioMenu2Component {

  equipos: Equipo[] = [];
  
  nombreOlimpiada = "XII OLIMPIADA INTERNA 2024";
  organizador = "ING. HUGO MURILLO ZEGARRA";
  fechaInicio = "17/06/2023"
  fechaFin = "30/09/2023"
  numeroSeguidores = "125";
  privacidadTorneo = "Publico";
  emailOrganizador = "renatobegazo@gmail.com";
  phoneNumberOrganizador = "981041701";

  constructor(
    private equipoService: EquipoService
  ) {  }

  ngOnInit(): void {
    this.loadEquipos();
  }

  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      console.log(equipos);
      this.equipos = equipos;
    });
  }
  
  comentarios: Comentario[] = [
    new Comentario('Usuario 1', 'Este es un gran producto.', "17/06/2023"),
    new Comentario('Usuario 2', 'Me encanta su servicio al cliente.', "17/06/2023"),
  ];

}
