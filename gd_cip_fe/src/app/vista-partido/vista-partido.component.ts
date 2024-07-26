import { Component, OnInit } from '@angular/core';
import { EquipoVistaService } from '../services/equipo-vista.service';
import { DatosEquipo, Partido, Jugador, Gol } from "../services/equipo-vista.service";
import { PartidosService } from "../services/partidos.service";
//import { PartidosService } from 'src/app/services/partidos.service';

@Component({
  selector: 'app-vista-partido',
  templateUrl: './vista-partido.component.html',
  styleUrls: ['./vista-partido.component.css']
})

export class VistaPartidoComponent implements OnInit{

  numPartido: number = 0; //Id partido, se muestra en el titulo
  nameTeam1: string = '';
  nameTeam2: string = '';
  estadoPartido: string = '';
  contadorGolesEquipo1: number = 0;
  contadorGolesEquipo2: number = 0;
  partido: any;
  equipo1: any = [];
  equipo2: any = [];
  playersEquip1: any = [];
  playersEquip2: any = [];
  
  faseId: number = 1; //Modificar de acuerdo a la fase a presentar

  goles: Gol[] = [];  // Variable para almacenar los goles obtenidos
  partidoId = 1;// Reemplaza con el ID del partido que necesitas

  //partido: any;
  datosEquipo1: DatosEquipo | null = null;
  datosEquipo2: DatosEquipo | null = null;


  constructor(
    private partidosService: PartidosService,
    private equipoVistaService: EquipoVistaService
  ) {}

  //selectedView: string = 'admin';

  ngOnInit(): void {
    this.loadMatchDetails();

  }

  loadMatchDetails(): void {
    
    // Cambiar de donde se obtenga
    const partidoId = 1; 
    const equipo1Id = 1;
    const equipo2Id = 2;

    this.partidosService.getPartido(partidoId).subscribe(data => {
      this.partido = data;
      this.loadTeamsDetails(partidoId, equipo1Id, equipo2Id);
    });
  }

  loadTeamsDetails(partidoId: number, equipo1Id: number, equipo2Id: number): void {
    this.partidosService.getPartido(this.faseId).subscribe((data: any) => {
      if (data && data.length > 0) {
        const partido = data[0]; // Ajusta esto según cómo recibas los datos
        this.numPartido = partido.id;
        this.nameTeam1 = partido.equipo1.nombre; 
        this.nameTeam2 = partido.equipo2.nombre;
        this.contadorGolesEquipo1 = partido.contadorGolesEquipo1;  //sacar de partido-detalle
        this.contadorGolesEquipo2 = partido.contadorGolesEquipo2;  //sacar de partido-detalle
        this.estadoPartido = partido.tipoResultado;
        this.playersEquip1 = partido.playersEquip1; //obtener de equipos
        this.playersEquip2 = partido.playersEquip2; //obtener de equipos
        this.equipoVistaService.getPartidoData(partidoId, equipo1Id).subscribe(data => {
          this.datosEquipo1 = data;
        });

        this.equipoVistaService.getPartidoData(partidoId, equipo2Id).subscribe(data => {
          this.datosEquipo2 = data;
        });

        this.equipoVistaService.getPartidoData(partidoId, equipo1Id).subscribe(data => {
          this.goles = data.goles;  // Almacena los goles obtenidos
        });
      }
    }, error => {
      console.error('Error al obtener los datos del partido:', error);
    });

    
  }
  
  getArray(count: number): any[] {
    return new Array(count);
  }

}
