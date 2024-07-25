import { Component, OnInit } from '@angular/core';
import { PartidoVistaService } from '../partido-vista.service'; // no sirve(?)
import { EquipoVistaService } from '../services/equipo-vista.service';
import { PartidosService } from 'src/app/services/partidos.service';

@Component({
  selector: 'app-vista-partido',
  templateUrl: './vista-partido.component.html',
  styleUrls: ['./vista-partido.component.css']
})

export class VistaPartidoComponent implements OnInit{
  
  nameCampeonato= "Partido N° 01";
  contadorGolesEquipo1 = 1;
  contadorGolesEquipo2 = 3;

  nameTeam1= 'Ingeniosos';
  nameTeam2 = 'Team CHIP';
  estadoPartido ="Finalizado";
/*
  nameTeam1: string = '';
  nameTeam2: string = '';
  estadoPartido: string = '';
*/
  partido: any = [];
  equipo1: any = [];
  equipo2: any = [];
  //playersEquip1: any = [];
  //playersEquip2: any = [];


  constructor(
    private partidosService: PartidosService,
  ) {}

  selectedView: string = 'admin';

  ngOnInit(): void {
   // this.cargarPartido("1"); // Cambiar '1' por el ID real que necesitas
  }
/*
  cargarPartido(id: string): void {
    this.partidosService.getPartidos(partidoId,equipoId).subscribe(

      (data) => {
        console.log(data)
        if (data && data.length > 0) {
          const partido = data[0];
          this.estadoPartido = partido.tipoResultado;
          this.nameTeam1 = partido.equipo1.id;
          this.nameTeam2 = partido.equipo2.nombre;
        }
        // Aquí debes adaptar los datos recibidos a tus variables
        
        this.partido = data;
        this.equipo1 = data.equipo1;
        this.equipo2 = data.equipo2;
        this.playersEquip1 = data.playersEquip1;
        this.playersEquip2 = data.playersEquip2;
        
      },
      error => {
        console.error('Error al cargar los partidos', error);
      }
    );
  }
*/
  
  playersEquip1 = [
    { nombre: 'Jugador1 Equipo1', 
      numero: 10,
      goles: 1, 
      golesContra:2,
      faltas:0,
      tarj_red: 1,
      tarj_yellow: 1,
      tarj_blue: 1, 
      cambios: "salida"
    },
    { nombre: 'Jugador2 Equipo1', 
      numero: 123,
      goles: 0, 
      golesContra: 0,
      faltas:2,
      tarj_red: 0,
      tarj_yellow: 1,
      tarj_blue: 0, 
      cambios: "entrada"
    },

  ];

  playersEquip2 = [
    { nombre: 'Player1 Equipo2', 
      numero: 10,
      goles: 2, 
      faltas: 1,
      golesContra:1,
      tarj_red: 1,
      tarj_yellow: 1,
      tarj_blue: 1, 
      cambios: "salida"
    },
  ];
  
  
  getArray(count: number): any[] {
    return new Array(count);
  }

}
