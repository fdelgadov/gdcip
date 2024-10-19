import { Component, Input } from '@angular/core';
import { EquipoService } from '../services/equipo.service';
import { ListaCampeonatosService } from '../services/lista-campeonatos.service';

interface Equipo {
  id?: number,
  email: string,
  nombre: string,
  entrenador: string,
  grupoId: number,
  campeonatoId: number
}
export interface Campeonato {
  id: number;
  tituloCampeonato: string;
  tipoCampeonato: string;
  fechaInicio: string;
  fechaFin: string;
  campeonatoId: number;
  organizadorNombre: string;
  organizadorEmail: string;
  organizadorNumero: string;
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

  @Input() idCampeonato = -1;
  campeonato!: Campeonato;

  equipos: Equipo[] = [];
  
  
  numeroSeguidores = "125";
  privacidadTorneo = "Publico";
  
  

  constructor(
    private equipoService: EquipoService,
    private listaCampeonatosService: ListaCampeonatosService
  ) {  }

  ngOnInit(): void {
    this.loadEquipos();
    this.cargarCampeonatos(this.idCampeonato);
  }

  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      this.equipos = equipos.filter(equipo => equipo.campeonatoId == this.idCampeonato);
      console.log('Equipos del campeonato',this.equipos);
    });
  }

  cargarCampeonatos(idCampeonato: number): void {
    this.listaCampeonatosService.getCampeonato(idCampeonato).subscribe((campeonato) => {
      this.campeonato = campeonato;
      console.log(this.campeonato); // Verifica los datos recibidos en la consola
    }, error => {
      console.error('Error al cargar campeonatos:', error);
    });
  }
  
  comentarios: Comentario[] = [
    new Comentario('Usuario 1', 'Este es un gran producto.', "17/06/2023"),
    new Comentario('Usuario 2', 'Me encanta su servicio al cliente.', "17/06/2023"),
  ];

}
