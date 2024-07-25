import { Component, OnInit } from '@angular/core';
import { EquipoVistaService } from '../services/equipo-vista.service';
import { DatosEquipo, Partido, Jugador } from "../services/equipo-vista.service";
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
  partido: any = [];
  equipo1: any = [];
  equipo2: any = [];
  playersEquip1: any = [];
  playersEquip2: any = [];
  faseId: number = 1; //Modificar de acuerdo a la fase a presentar


  constructor(
    private partidosService: PartidosService,
  ) {}

  //selectedView: string = 'admin';

  ngOnInit(): void {
    this.getPartidoData(this.faseId);
  }

  getPartidoData(faseId: number): void {
    this.partidosService.getPartido(faseId).subscribe((data: any) => {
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
      }
    }, error => {
      console.error('Error al obtener los datos del partido:', error);
    });
  }
  
  getArray(count: number): any[] {
    return new Array(count);
  }

}
