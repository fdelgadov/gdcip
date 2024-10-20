import { Component, Input } from '@angular/core';
import { EquipoService } from '../services/equipo.service';
import { ListaCampeonatosService } from '../services/lista-campeonatos.service';
import { Campeonato, CampeonatoService } from '../services/campeonato.service';
import { EquipoCampeonatoService } from '../services/equipo-campeonato.service';
import { Observable } from 'rxjs';
import { GlobalService } from '../services/global.service';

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
  ) { }
}

@Component({
  selector: 'app-inicio-menu2',
  templateUrl: './inicio-menu2.component.html',
  styleUrls: ['./inicio-menu2.component.css']
})
export class InicioMenu2Component {

  idCampeonato = -1;
  @Input() campeonato!: Campeonato;

  equipos: Equipo[] = [];


  numeroSeguidores = "125";
  privacidadTorneo = "Publico";



  constructor(
    private equipoService: EquipoService,
    private campeonatoService: CampeonatoService,
    private globalService: GlobalService,
    private equipoCampeonatoService: EquipoCampeonatoService,
  ) { }

  ngOnInit(): void {
    this.globalService.campeonatoSelected$.subscribe(id => {
      this.idCampeonato = id; // Asignar el id del campeonato seleccionado
      this.loadEquipos(); // Cargar los equipos cuando cambie el campeonato
    });
    //this.loadEquipos();
    //this.cargarCampeonatos(this.idCampeonato);
  }

  

  loadEquipos(): void {

   if (this.idCampeonato !== -1) {
      this.equipoService.getEquipos().subscribe(equipos => {
        this.equipos = equipos.filter(equipo => equipo.campeonatoId == this.idCampeonato);
        console.log('Equipos del campeonato', this.equipos);
      });
    } else {
      console.log('idCampeonato no válido:', this.idCampeonato);
    }
  }

  cargarCampeonatos(idCampeonato: number): void {
    this.campeonatoService.getCampeonato(idCampeonato).subscribe((campeonato) => {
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
