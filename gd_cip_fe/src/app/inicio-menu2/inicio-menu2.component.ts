import { Component } from '@angular/core';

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
  nombreOlimpiada = "XII OLIMPIADA INTERNA 2024";
  organizador = "ING. HUGO MURILLO ZEGARRA";
  fechaInicio = "17/06/2023"
  fechaFin = "30/09/2023"
  numeroSeguidores = "125";
  privacidadTorneo = "Publico";
  emailOrganizador = "renatobegazo@gmail.com";
  phoneNumberOrganizador = "981041701";
  campeonatos = [
    { nombre: 'Campeonato 1' },
    { nombre: 'Campeonato 2' },
    { nombre: 'Campeonato 3' },
    { nombre: 'Campeonato 4' },
    { nombre: 'Campeonato 5' },
    { nombre: 'Campeonato 6' }, 
  ];
  comentarios: Comentario[] = [
    new Comentario('Usuario 1', 'Este es un gran producto.', "17/06/2023"),
    new Comentario('Usuario 2', 'Me encanta su servicio al cliente.', "17/06/2023"),
  ];

}
