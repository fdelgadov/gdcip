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
  tipoCampeonato: number;
  fechaInicio: string;
  fechaFin: string;
  campeonatoId: number;
  organizadorNombre: string;
  organizadorEmail: string;
  organizadorNumero: string;
  urlImagen: string;
}
export class Comentario {
  constructor(
    public nombre: string,
    public textoComentario: string,
    public fecha: string
  ) { }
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
  ) { }

  ngOnInit(): void {
    this.loadEquipos();
    this.cargarCampeonatos(this.idCampeonato);
  }

  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      this.equipos = equipos;
      console.log(this.equipos);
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

  // Función para dividir los equipos en grupos
  getEquiposEnGrupos(tamañoGrupo: number) {
    let grupos = [];
    for (let i = 0; i < this.equipos.length; i += tamañoGrupo) {
      grupos.push(this.equipos.slice(i, i + tamañoGrupo));
    }
    return grupos;
  }

  comentarios: Comentario[] = [
    new Comentario('Usuario 1', 'Este es un gran producto.', "17/06/2023"),
    new Comentario('Usuario 2', 'Me encanta su servicio al cliente.', "17/06/2023"),
  ];

}
