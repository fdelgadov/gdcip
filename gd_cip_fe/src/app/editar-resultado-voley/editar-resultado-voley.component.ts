
import { PartidoDetalleRequestDTO, PartidoDTO, PartidoResponseDTO, PartidosService } from '../services/partidos.service';
import { PlayerService } from '../services/player.service';
import { GlobalService } from '../services/global.service';
import { RegisterUserComponent } from '../register-user/register-user.component';
import { Tarjeta } from '../services/equipo-vista.service';
import { TablaPartidosComponent } from '../tabla-partidos/tabla-partidos.component';
import { Equipo, EquipoService } from '../services/equipo.service';

import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges} from '@angular/core';
import { PartidosVolleyService, VoleyMatchDetail, VoleyMatchDTO } from '../services/partidos-volley.service';
import { combineLatest, pipe, Subject, take, takeUntil } from 'rxjs';

@Component({
  selector: 'app-editar-resultado-voley',
  templateUrl: './editar-resultado-voley.component.html',
  styleUrls: ['./editar-resultado-voley.component.css']
})
export class EditarResultadoVoleyComponent implements OnInit, OnChanges, OnDestroy{

  @Input() partido!: VoleyMatchDTO
  @Input() campeonatoId!: number

  @Output() onEliminar = new Subject<void>()
  @Output() onGuardar = new Subject<void>()

  // Definir las opciones de sets
  setsOptions = [1, 3, 5];
  
  numeroDeSets: number = 1; // Valor inicial predeterminado

  equipo1: any = {
    goles: [],
    alineacion: []
  };

  equipo2: any = {
    goles: [],
    alineacion: []
  };

  partidoEquipo1DetDel: any
  partidoEquipo2DetDel: any
  //mejorJugador: string | null = null;
  mejorJugadorId: number | null = null;
  mejorPorteroId: number | null = null
  allPlayers: any[] = [];

  selectedStatus = ""
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  //Equipos
  allTeams: Equipo[] = []

  selectedTeam1: number | undefined;
  selectedTeam2: number | undefined;  

  estado = this.gs.partidoFutbolEstado
  equipo1Id = -1
  equipo2Id = -1

  destroy$ = new Subject<void>()

  tipoEditableBox = this.gs.tipoEditableBox

  constructor(
    private partidoService: PartidosService,
    private playerService: PlayerService,
    private partidoVoleyService: PartidosVolleyService,
    private gs: GlobalService,
  ) { }

  ngOnInit() {
    console.log("ngOnInit()");
    this.inicializarEliminarDetalles()
    this.loadEquiposEnCampeonato()
    /*
    this.initializeGoles();
    this.onSetsChange();
    this.inicializarEliminarDetalles();
    this.loadPartido(this.gs.partidoId);
    this.loadAllPlayers();
    this.loadAllTeams();
    */
  }

  ngOnChanges(changes: SimpleChanges): void {
    //ACTUALIZA LA INFORMACION DEL PARTIDO
    if (changes['partido']){
      this.partido = changes['partido'].currentValue
      this.reloadPartidoData()
    }
  }

  get setsArray(): number[] {
    return Array(this.numeroDeSets).fill(0).map((_, i) => i + 1); // Genera el número de sets
  }

  onSetsChange() {
    console.log(`Número de sets actualizado a: ${this.numeroDeSets}`);
    this.initializeGoles(); // Actualiza los goles al cambiar el número de sets
  }

  private initializeGoles() {
    this.equipo1.goles = Array(this.numeroDeSets).fill(0); // Inicializa los goles
    this.equipo2.goles = Array(this.numeroDeSets).fill(0); // Inicializa los goles
  }

  loadEquiposEnCampeonato(){
    this.gs.equiposEnCampeonato$
      .pipe(take(1))
      .subscribe((data: Equipo[]) => {
        this.allTeams = data
        console.log("equipos-en-campeonato", this.allTeams)
      })
  }

  /*
  loadAllTeams(){
    this.equipoService.getEquipos().subscribe((equipos: Equipo[]) => {
      this.allTeams = equipos.map(equipo => ({
        id: equipo.id ?? 0,   
        name: equipo.nombre   
      }));
    });
  }
  */

  loadAllPlayers() {
    /* Julio
    this.allPlayers = [
      ...this.equipo1.alineacion,
      ...this.equipo2.alineacion
    ];
    this.playerService.getPlayers().subscribe(players => {
      this.allPlayers = players;
    });
    */
    this.playerService.getPlayers().subscribe(players => {
      this.gs.updateJugadores(players)
      this.allPlayers = players
      this.mejorJugadorId = this.gs.partidoFutbolDTO.mejorJugadorId
      this.mejorPorteroId = this.gs.partidoFutbolDTO.mejorPorteroId

      console.log("GS jugadores", players)
    })
  }

  //CARGA LA INFORMACION ASOCIADA AL PARTIDO
  reloadPartidoData(){
    console.log("editar resultado partido", this.partido)
    if(!this.partido)
      return
    this.numeroDeSets = this.partido.numeroSets

    this.selectedTeam1 = this.partido.equipo1Id
    this.selectedTeam2 = this.partido.equipo2Id

    this.selectedStatus = this.partido.estado

    console.log("equipo1Id", this.partido.equipo1Id)
    console.log("equipo2Id", this.partido.equipo2Id)
    this.loadPartidoDetalle()
  }

  loadPartidoDetalle(){
    combineLatest([
      this.partidoService.getPartidoEquipo(this.partido.id, this.partido.equipo1Id),
      this.partidoService.getPartidoEquipo(this.partido.id, this.partido.equipo2Id),
    ])
    .pipe(take(1))
    .subscribe(([partidoEquipo1Data, partidoEquipo2Data]) => {
      this.equipo1 = this.mapResponseToTeam(partidoEquipo1Data)
      this.equipo2 = this.mapResponseToTeam(partidoEquipo2Data)
      console.log("equipo1Detalle", this.equipo1)
      console.log("equipo2Detalle", this.equipo2)
    })
  }

  /*
  loadPartido(partidoId: number) {
    this.selectedStatus = this.gs.partidoFutbolDTO.tipoResultado;
    this.equipo1Id = this.gs.partidoFutbolDTO.equipo1Id;
    this.equipo2Id = this.gs.partidoFutbolDTO.equipo2Id;
  
    // Si no hay equipos seleccionados, inicializa todo vacío
    if (this.equipo1Id === undefined || this.equipo2Id === undefined || this.equipo1Id === -1 || this.equipo2Id === -1) {
      this.inicializarPartidoVacio();
      return;
    }
  
    // Continuar con la carga de los equipos si están seleccionados
    this.selectedTeam1 = this.equipo1Id;
    this.selectedTeam2 = this.equipo2Id;
  
    //console.log("Cargando partido con ID:", partidoId);
  
    // Equipo 1
    this.partidoService.getPartidoEquipo(partidoId, this.equipo1Id).subscribe(
      response1 => {
        if (response1) {
          console.log('Respuesta del equipo 1:', response1);
          this.mapResponseToTeam(response1, this.equipo1);
          this.marcador.equipo1 = this.equipo1.goles.length;
        } else {
          console.error('Error: La respuesta del equipo 1 es nula o indefinida.');
        }
      },
      error => {
        console.error('Error al cargar los datos del equipo 1:', error);
      }
    );
  
    // Equipo 2
    this.partidoService.getPartidoEquipo(partidoId, this.equipo2Id).subscribe(
      response2 => {
        if (response2) {
          console.log('Respuesta del equipo 2:', response2);
          this.mapResponseToTeam(response2, this.equipo2);
          this.marcador.equipo2 = this.equipo2.goles.length;
        } else {
          console.error('Error: La respuesta del equipo 2 es nula o indefinida.');
        }
      },
      error => {
        console.error('Error al cargar los datos del equipo 2:', error);
      }
    );
  }
  */
  
  inicializarPartidoVacio() {
    this.equipo1 = {
      nombre: 'Equipo 1',
      goles: [],
      tarjetas: [],
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: []
    };
  
    this.equipo2 = {
      nombre: 'Equipo 2',
      goles: [],
      tarjetas: [],
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: []
    };
  
    this.marcador = {
      equipo1: 0,
      equipo2: 0
    };
  
    this.selectedTeam1 = undefined;
    this.selectedTeam2 = undefined;
  
    console.log("Partido inicializado sin equipos.");
  }
  
  /*
  mapResponseToTeam(response: any, equipo: any) {
    equipo.goles = response.goles || [];
    equipo.tarjetas = [
      ...response.tarjetasAmarillas,
      ...response.tarjetasRojas,
      ...response.tarjetasAzules
    ];
    equipo.faltas = response.faltas || [];
    equipo.alineacion = response.alineacion || [];
    equipo.sustituciones = response.sustituciones || [];
    equipo.golEnContra = response.golesContra || [];
    equipo.asistencias = response.asistencias || [];
    equipo.nombre = response.nombre || equipo.nombre;
  }
  */

  mapResponseToTeam(response: any){
    let res: VoleyMatchDetail = {
      alineacion: response.alineacion,
      goles: response.goles
    }

    return res
  }

  incrementScore(equipo: 'equipo1' | 'equipo2') {
    this.marcador[equipo]++;
    //this.updateGoles(equipo);
  }

  decrementScore(equipo: 'equipo1' | 'equipo2') {
    if (this.marcador[equipo] > 0) {
      this.marcador[equipo]--;
      //this.updateGoles(equipo);
    }
  }

  /*
  updateGoles(equipo: 'equipo1' | 'equipo2') {
    const golesDiff = this.marcador[equipo] - this[equipo].goles.length;
    if (golesDiff > 0) {
      for (let i = 0; i < golesDiff; i++) {
        this[equipo].goles.push({ jugador: null }); // Añade un gol
      }
    } else {
      this[equipo].goles.splice(this[equipo].goles.length + golesDiff); // Remueve goles
    }
  }
  */

  onStatusChange(newStatus: string) {
    this.selectedStatus = newStatus;
    console.log('Estado del partido cambiado a:', newStatus);
  }

  onItemSelected(flag: number, equipoId: number){
    console.log("onItemSelected")
    /*
    if (flag == 1) {
      this.gs.updateEquipo1Id(equipoId)
    }
    else {
      this.gs.updateEquipo2Id(equipoId)
    }
    */
  }
  

  @Output() onGuardarExitoso: EventEmitter<boolean> = new EventEmitter(); // Evento emitir, parte del actualizar y guardar del boton
  
  /*Observacion:
   - Al crear un nuevo partido el siguiente partido, por alguna razon intercambian datos
  */
  guardar() {
    //Por mientras un condicional para evitar equipo repetidos
    if (this.selectedTeam1 === undefined || this.selectedTeam2 === undefined) {
      console.error('Ambos equipos deben ser seleccionados.');
      return;
    }

    if (this.selectedTeam1 === this.selectedTeam2) {
      console.error('No puedes seleccionar el mismo equipo para ambos.');
      return;
    }
    
    const partido: VoleyMatchDTO = {
      id: this.partido.id,
      fecha: this.partido.fecha,
      puntaje11: 0,
      puntaje12: 0,
      puntaje21: 0,
      puntaje22: 0,
      puntaje31: 0,
      puntaje32: 0,
      puntaje41: 0,
      puntaje42: 0,
      puntaje51: 0,
      puntaje52: 0,
      campeonatoId: this.partido.campeonatoId,
      estado: this.selectedStatus,
      equipo1Id: this.selectedTeam1,
      equipo2Id: this.selectedTeam2,
      numeroSets: this.numeroDeSets
    }

    this.partidoVoleyService.save(partido)
    .pipe(take(1))
    .subscribe(data => {
      console.log("partido guardado", data)

      //Cargar partido en la vista
      this.partidoVoleyService.findByCampeonatoId(this.campeonatoId)
      .pipe(take(1))
      .subscribe(data => {
        this.gs.updatePartidos(data)
      })

      this.onGuardar.next()
      this.inicializarPartidoVacio()
      this.inicializarEliminarDetalles()
    })
  }

  getNuevaAlineacion(alineacion1: any[], alineacion2: any[]){
    
    const nuevaAlineacion = [
      ...alineacion1.map((jugador:any) => ({
        ...jugador,
      })),
      ...alineacion2.map((jugador:any) => ({
        ...jugador,
      }))
    ];

    console.log("Nueva Alineacion", nuevaAlineacion)

    return nuevaAlineacion
  }

  getNuevosGoles(gol1: any[], gol2: any[]) {
    const nuevosGoles = [
      ...gol1.map((gol:any) => ({
        ...gol,
      })),
      ...gol2.map((gol:any) => ({
        ...gol,
      }))
    ];
    console.log("Nuevos goles", nuevosGoles)

    return nuevosGoles
  }

  /*getNuevosGoles() {
    const nuevosGoles = [
      ...this.equipo1.goles.map((gol: any) => ({
        ...gol,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.goles.map((gol: any) => ({
        ...gol,
        equipoId: this.equipo2Id
      }))
    ]
    console.log("Nuevos goles", nuevosGoles)

    return nuevosGoles
  }*/

  
  getNuevasFaltas(faltas1: any[], faltas2: any[]) {
    const nuevasFaltas = [
      ...faltas1.map((falta:any) => ({
        ...falta,
        equipoId: this.equipo1Id
      })),
      ...faltas2.map((falta:any) => ({
        ...falta,
        equipoId: this.equipo2Id
      }))

      /*...this.equipo1.faltas.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.faltas.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo2Id
      })),*/
    ];
    console.log("Nuevas faltas:", nuevasFaltas)

    return nuevasFaltas
  }

  getNuevoGolEnContra(golEnContra1: any[], golEnContra2: any[]){
    const nuevosGolesEnContra = [

      ...golEnContra1.map((golesEnContra:any) => ({
        ...golesEnContra,
        equipoId: this.equipo1Id
      })),
      ...golEnContra2.map((golesEnContra:any) => ({
        ...golesEnContra,
        equipoId: this.equipo2Id
      }))

      /*...this.equipo1.golEnContra.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.golEnContra.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo2Id
      }))*/
    ];
    console.log("Nuevos goles en contra", nuevosGolesEnContra)

    return nuevosGolesEnContra
  }
 
  getNuevaSustitucion(sustituciones1: any[], sustituciones2: any[]){

    const nuevaSustitucion = [

      ...sustituciones1.map((sustitucion:any) => ({
        ...sustitucion,
        equipoId: this.equipo1Id
      })),
      ...sustituciones2.map((sustitucion:any) => ({
        ...sustitucion,
        equipoId: this.equipo2Id
      }))
      /*...this.equipo1.sustituciones.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.sustituciones.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo2Id
      }))*/
    ];
    console.log("Nueva Sustitucion", nuevaSustitucion)

    return nuevaSustitucion
  }
  

  getNuevaTarjetaAmarilla(tarjetas1: any[], tarjetas2: any[]){
    const nuevaTarjetaAmarilla = [
      ...tarjetas1.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id
      })),
      ...tarjetas2.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id
      }))
      
      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id  
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id  
      }))*/
    ];

    console.log("Nueva Tarjeta Amarilla", nuevaTarjetaAmarilla)

    return nuevaTarjetaAmarilla

  }
  getNuevaTarjetaRoja(tarjetas1: any[], tarjetas2: any[]){
    const nuevaTarjetaRoja = [
      ...tarjetas1.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id
      })),
      ...tarjetas2.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id
      }))

      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.gs.partidoFutbolDTO.equipo1Id
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.gs.partidoFutbolDTO.equipo2Id 
      })),*/
    ];
    console.log("Nueva Tarjeta Roja", nuevaTarjetaRoja)

    return nuevaTarjetaRoja
  }
  getNuevaTarjetaAzul(tarjetas1: any[], tarjetas2: any[]){
    const nuevaTarjetaAzul= [
      ...tarjetas1.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id
      })),
      ...tarjetas2.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id
      }))

      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id  
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id  
      }))*/
    ];
    console.log("Nueva Tarjeta Azul", nuevaTarjetaAzul)

    return nuevaTarjetaAzul
  }

  
  handleCambiarPuntaje(equipoId: number) {
    if (equipoId == this.equipo1Id) this.incrementScore("equipo1")
    else this.incrementScore("equipo2")
  }

  inicializarEliminarDetalles(){
    this.partidoEquipo1DetDel = {
      goles: [],
      tarjetas: [],
      /*tarjetasAmarillas: [],
      tarjetasRojas: [],
      tarjetasAzules: [],*/
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golesContra: [],
    }

    this.partidoEquipo2DetDel = {
      goles: [],
      tarjetas: [],
      /*tarjetasAmarillas: [],
      tarjetasRojas: [],
      tarjetasAzules: [],*/
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golesContra: [],
    }
  }
  
  eliminarPartido(){
    this.partidoVoleyService.deleteById(this.partido.id)
    .pipe(take(1))
    .subscribe(data => {
      this.partidoVoleyService.findByCampeonatoId(this.campeonatoId)
      .pipe(take(1))
      .subscribe(data => {
        this.gs.updatePartidos(data)
      })
      this.onEliminar.next()
      this.inicializarPartidoVacio()
      this.inicializarEliminarDetalles()
    })
  }

  ngOnDestroy(): void {
      this.destroy$.next()
      this.destroy$.complete()
  }
}

/*Observaciones: 
- Se debe definir primero las alineaciones, sin eso el partido al modificar goles se bugea y asigna al equipo contrario
*/ 