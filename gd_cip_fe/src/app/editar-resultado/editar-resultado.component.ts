import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { PartidosService } from '../services/partidos.service';
import { PlayerService } from '../services/player.service';
import { GlobalService } from '../services/global.service';
import { RegisterUserComponent } from '../register-user/register-user.component';
import { Tarjeta } from '../services/equipo-vista.service';
import { TablaPartidosComponent } from '../tabla-partidos/tabla-partidos.component';
import { Equipo, EquipoService } from '../services/equipo.service';
import { Campeonato } from '../services/campeonato.service';
import { combineLatest, Subject, takeUntil } from 'rxjs';

//declare var $: any;

@Component({
  selector: "app-editar-resultado",
  templateUrl: "./editar-resultado.component.html",
  styleUrls: ["./editar-resultado.component.css"],
})
export class EditarResultadoComponent implements OnInit, OnDestroy {
  equipo1: any = {
    nombre: "Equipo 1",
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: [], //Asistencias
  };

  equipo2: any = {
    nombre: "Equipo 2",
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: [], //Asistencias
  };

  partidoEquipo1DetDel: any;
  partidoEquipo2DetDel: any;
  //mejorJugador: string | null = null;
  mejorJugadorId: number | null = null;
  mejorPorteroId: number | null = null;
  allPlayers: any[] = [];

  selectedStatus = "";
  marcador = {
    equipo1: 0,
    equipo2: 0,
  };
  fase: number = 0;

  //Equipos
  allTeams: { id: number; name: string }[] = [];
  filteredTeams1: { id: number; name: string }[] = [];
  filteredTeams2: { id: number; name: string }[] = [];

  selectedTeam1: number | undefined;
  selectedTeam2: number | undefined;

  idCampeonato: number = -1;

  estado = this.gs.partidoFutbolEstado;
  equipo1Id = -1;
  equipo2Id = -1;

  destroy$ = new Subject<void>();
  equiposEnCampeonato$ = this.gs.equiposEnCampeonato$;

  @Input() campeonato!: Campeonato;
  @Input() isHidden: boolean = false;

  constructor(
    private partidoService: PartidosService,
    private playerService: PlayerService,
    private equipoService: EquipoService,
    private gs: GlobalService
  ) { }

  ngOnInit() {
    /*this.gs.campeonatoSelected$.subscribe(id => {
      this.idCampeonato = id;
      //console.log("idCampeonato recibido del GlobalService:", this.idCampeonato);
      this.loadAllTeams(); // Cargamos los equipos una vez que obtenemos el idCampeonato
    });*/

    //Carga los equipos agregados al campeonato
    /*this.equiposEnCampeonato$.subscribe((equipos: Equipo[]) => {
      this.allTeams = equipos
        .map(equipo => ({
          id: equipo.id,
          name: equipo.nombre
        }))
    })*/
    this.fase = this.gs.partidoFutbolDTO.fase;
    this.equiposEnCampeonato$
      .pipe(takeUntil(this.destroy$))
      .subscribe((equipos: Equipo[]) => {
        this.allTeams = equipos.map((equipo) => ({
          id: equipo.id,
          name: equipo.nombre,
        }));
      });

    //console.log("ngOnInit()")
    this.inicializarEliminarDetalles();
    this.loadPartido(this.gs.partidoId);
    this.loadAllPlayers();
    if (this.selectedTeam1 !== undefined && this.selectedTeam2 !== undefined) {
      this.filteredTeams1 = this.allTeams.filter(team => team.id! !== this.selectedTeam2);
      this.filteredTeams2 = this.allTeams.filter(team => team.id! !== this.selectedTeam1);
    } else {
      this.filteredTeams1 = [...this.allTeams];
      this.filteredTeams2 = [...this.allTeams];
    }
  }

  loadAllTeams() {
    this.equipoService.getEquipos().subscribe((equipos: Equipo[]) => {
      //console.log("Equipos obtenidos:", equipos);
      this.allTeams = equipos
        .filter((equipo) => equipo.campeonatoId === this.idCampeonato)
        .map((equipo) => ({
          id: equipo.id ?? 0,
          name: equipo.nombre,
        }));
      //console.log("Equipos filtrados:", this.allTeams);
    });
  }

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
    this.playerService.getPlayers().subscribe((players) => {
      this.gs.updateJugadores(players);
      this.allPlayers = players;
      this.mejorJugadorId = this.gs.partidoFutbolDTO.mejorJugadorId;
      this.mejorPorteroId = this.gs.partidoFutbolDTO.mejorPorteroId;

      console.log("GS jugadores", players);
    });
  }

  loadPartido(partidoId: number) {
    this.selectedStatus = this.gs.partidoFutbolDTO.tipoResultado;
    this.equipo1Id = this.gs.partidoFutbolDTO.equipo1Id;
    this.equipo2Id = this.gs.partidoFutbolDTO.equipo2Id;

    // Si no hay equipos seleccionados, inicializa todo vacío
    if (
      this.equipo1Id === undefined ||
      this.equipo2Id === undefined ||
      this.equipo1Id === -1 ||
      this.equipo2Id === -1
    ) {
      this.inicializarPartidoVacio();
      return;
    }

    // Continuar con la carga de los equipos si están seleccionados
    this.selectedTeam1 = this.equipo1Id;
    this.selectedTeam2 = this.equipo2Id;

    //console.log("Cargando partido con ID:", partidoId);

    // Equipo 1
    this.partidoService.getPartidoEquipo(partidoId, this.equipo1Id).subscribe(
      (response1) => {
        if (response1) {
          console.log("Respuesta del equipo 1:", response1);
          this.mapResponseToTeam(response1, this.equipo1);
          this.marcador.equipo1 = this.equipo1.goles.length;
        } else {
          console.error(
            "Error: La respuesta del equipo 1 es nula o indefinida."
          );
        }
      },
      (error) => {
        console.error("Error al cargar los datos del equipo 1:", error);
      }
    );

    // Equipo 2
    this.partidoService.getPartidoEquipo(partidoId, this.equipo2Id).subscribe(
      (response2) => {
        if (response2) {
          console.log("Respuesta del equipo 2:", response2);
          this.mapResponseToTeam(response2, this.equipo2);
          this.marcador.equipo2 = this.equipo2.goles.length;
        } else {
          console.error(
            "Error: La respuesta del equipo 2 es nula o indefinida."
          );
        }
      },
      (error) => {
        console.error("Error al cargar los datos del equipo 2:", error);
      }
    );
  }

  inicializarPartidoVacio() {
    this.equipo1 = {
      nombre: "Equipo 1",
      goles: [],
      tarjetas: [],
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: [],
    };

    this.equipo2 = {
      nombre: "Equipo 2",
      goles: [],
      tarjetas: [],
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: [],
    };

    this.marcador = {
      equipo1: 0,
      equipo2: 0,
    };

    this.selectedTeam1 = undefined;
    this.selectedTeam2 = undefined;

    console.log("Partido inicializado sin equipos.");
  }

  mapResponseToTeam(response: any, equipo: any) {
    equipo.goles = response.goles || [];

    equipo.tarjetas = [
      ...response.tarjetasAmarillas,
      ...response.tarjetasRojas,
      ...response.tarjetasAzules,
    ];

    equipo.faltas = response.faltas || [];
    equipo.alineacion = response.alineacion || [];
    equipo.sustituciones = response.sustituciones || [];
    equipo.golEnContra = response.golesContra || [];
    equipo.asistencias = response.jugadasPartido || [];
    equipo.nombre = response.nombre || equipo.nombre;

    equipo.alineacion.forEach((element: any) => {
      const jugador = this.allPlayers.find(
        (jugador) => jugador.id === element.jugadorId
      );
      if (jugador) {
        element.codCIP = jugador.codCIP;
        element.nombre = jugador.name;
      }
    });
  }

  incrementScore(equipo: "equipo1" | "equipo2") {
    this.marcador[equipo]++;
    //this.updateGoles(equipo);
  }

  decrementScore(equipo: "equipo1" | "equipo2") {
    if (this.marcador[equipo] > 0) {
      this.marcador[equipo]--;
      this.updateGoles(equipo);
    }
  }

  updateGoles(equipo: "equipo1" | "equipo2") {
    const golesDiff = this.marcador[equipo] - this[equipo].goles.length;
    if (golesDiff > 0) {
      for (let i = 0; i < golesDiff; i++) {
        this[equipo].goles.push({ jugador: null }); // Añade un gol
      }
    } else {
      this[equipo].goles.splice(this[equipo].goles.length + golesDiff); // Remueve goles
    }
  }

  onStatusChange(newStatus: string) {
    this.selectedStatus = newStatus;
    console.log("Estado del partido cambiado a:", newStatus);
  }

  onItemSelected(flag: number, equipoId: number) {
    console.log("onItemSelected");
    if (flag == 1) {
      this.gs.updateEquipo1Id(equipoId);
      this.selectedTeam1 = equipoId;
      // Actualiza las opciones del segundo select
      this.filteredTeams2 = this.allTeams.filter(team => team.id !== this.selectedTeam1);
    } else {
      this.gs.updateEquipo2Id(equipoId);
      this.selectedTeam2 = equipoId;
      // Actualiza las opciones del primer select
      this.filteredTeams1 = this.allTeams.filter(team => team.id !== this.selectedTeam2);
    }
  }

  @Output() onGuardarExitoso: EventEmitter<boolean> = new EventEmitter(); // Evento emitir, parte del actualizar y guardar del boton

  guardar() {
    //Por mientras un condicional para evitar equipo repetidos
    if (this.selectedTeam1 === undefined || this.selectedTeam2 === undefined) {
      console.error("Ambos equipos deben ser seleccionados.");
      return;
    }

    if (this.selectedTeam1 === this.selectedTeam2) {
      console.error("No puedes seleccionar el mismo equipo para ambos.");
      return;
    }

    this.gs.partidoFutbolDTO.equipo1Id = this.selectedTeam1;
    this.gs.partidoFutbolDTO.equipo2Id = this.selectedTeam2;

    const partido = {
      id: this.gs.partidoId,
      campeonatoId: this.campeonato.id,
      equipo1Id: this.gs.partidoFutbolDTO.equipo1Id,
      equipo2Id: this.gs.partidoFutbolDTO.equipo2Id,
      fecha: this.gs.partidoFutbolDTO.fecha,
      fase: this.gs.partidoFutbolDTO.fase,
      /* Cambios de JULIO
      equipo1: this.equipo1,
      equipo2: this.equipo2,
      fecha: new Date().toISOString().split('T')[0], // Reemplazar con la fecha
      */
      tipoResultado: this.selectedStatus,
      marcadorEquipo1: this.marcador.equipo1,
      marcadorEquipo2: this.marcador.equipo2,
      mejorJugadorId: this.mejorJugadorId,
      mejorPorteroId: this.mejorPorteroId,
    };

    console.log("Guardando partido:", partido);

    const detallePartido = {
      goles: this.getNuevosGoles(this.equipo1.goles, this.equipo2.goles),
      tarjetasAmarillas: this.getNuevaTarjetaAmarilla(
        this.equipo1.tarjetas,
        this.equipo2.tarjetas
      ),
      tarjetasRojas: this.getNuevaTarjetaRoja(
        this.equipo1.tarjetas,
        this.equipo2.tarjetas
      ),
      tarjetasAzules: this.getNuevaTarjetaAzul(
        this.equipo1.tarjetas,
        this.equipo2.tarjetas
      ),
      faltas: this.getNuevasFaltas(this.equipo1.faltas, this.equipo2.faltas),
      alineacion: this.getNuevaAlineacion(
        this.equipo1.alineacion,
        this.equipo2.alineacion
      ),
      sustituciones: this.getNuevaSustitucion(
        this.equipo1.sustituciones,
        this.equipo2.sustituciones
      ),
      golesContra: this.getNuevoGolEnContra(
        this.equipo1.golEnContra,
        this.equipo2.golEnContra
      ),
      portero: [],
      jugadasPartido: this.getNuevaAsistencia(
        this.equipo1.asistencias,
        this.equipo2.asistencias
      ),
    };

    console.log("Guardando detalles del partido:", detallePartido);

    const eliminarDetallePartido = {
      goles: this.getNuevosGoles(
        this.partidoEquipo1DetDel.goles,
        this.partidoEquipo2DetDel.goles
      ),
      tarjetasAmarillas: this.getNuevaTarjetaAmarilla(
        this.partidoEquipo1DetDel.tarjetas,
        this.partidoEquipo2DetDel.tarjetas
      ),
      tarjetasRojas: this.getNuevaTarjetaRoja(
        this.partidoEquipo1DetDel.tarjetas,
        this.partidoEquipo2DetDel.tarjetas
      ),
      tarjetasAzules: this.getNuevaTarjetaAzul(
        this.partidoEquipo1DetDel.tarjetas,
        this.partidoEquipo2DetDel.tarjetas
      ),
      faltas: this.getNuevasFaltas(
        this.partidoEquipo1DetDel.faltas,
        this.partidoEquipo2DetDel.faltas
      ),
      alineacion: this.getNuevaAlineacion(
        this.partidoEquipo1DetDel.alineacion,
        this.partidoEquipo2DetDel.alineacion
      ),
      sustituciones: this.getNuevaSustitucion(
        this.partidoEquipo1DetDel.sustituciones,
        this.partidoEquipo2DetDel.sustituciones
      ),
      golesContra: this.getNuevoGolEnContra(
        this.partidoEquipo1DetDel.golEnContra,
        this.partidoEquipo2DetDel.golEnContra
      ),
      jugadasPartido: this.getNuevaAsistencia(
        this.partidoEquipo1DetDel.asistencias,
        this.partidoEquipo2DetDel.asistencias
      ),
    };

    console.log("eliminarDetPar", eliminarDetallePartido)

    /*
    this.partidoService.deletePartidoDet(eliminarDetallePartido).subscribe((data) => {
      console.log("Detalles eliminados", data)
      this.inicializarEliminarDetalles()
    })

    this.partidoService.savePartidoDet(detallePartido).subscribe((data) => {
      console.log("Detalles guardados", data)

      this.onGuardarExitoso.emit();//parte de guardar
      this.gs.emitUpdatePartidos()
    })

    this.partidoService.savePartido(1, partido).subscribe(response => {
      console.log('Marcador guardado:', response);
    });
    */

    combineLatest([
      this.partidoService.deletePartidoDet(eliminarDetallePartido),
      this.partidoService.savePartidoDet(detallePartido),
      this.partidoService.savePartido(1, partido)
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([deletePartidoData, savePartidoDet, savePartido]) => {
        this.onGuardarExitoso.emit()
        this.inicializarEliminarDetalles()
        console.log("emitUpdatePartidos()")
        this.gs.emitUpdatePartidos()
      })
  }

  getNuevaAlineacion(alineacion1: any[], alineacion2: any[]) {
    const nuevaAlineacion = [
      ...alineacion1.map((jugador: any) => ({
        ...jugador,
      })),
      ...alineacion2.map((jugador: any) => ({
        ...jugador,
      })),
    ];

    console.log("Nueva Alineacion", nuevaAlineacion);

    return nuevaAlineacion;
  }

  getNuevosGoles(gol1: any[], gol2: any[]) {
    const nuevosGoles = [
      ...gol1.map((gol: any) => ({
        ...gol,
      })),
      ...gol2.map((gol: any) => ({
        ...gol,
      })),
    ];
    console.log("Nuevos goles", nuevosGoles);

    return nuevosGoles;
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
      ...faltas1.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo1Id,
      })),
      ...faltas2.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo2Id,
      })),

      /*...this.equipo1.faltas.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.faltas.map((falta: any) => ({
        ...falta,
        equipoId: this.equipo2Id
      })),*/
    ];
    console.log("Nuevas faltas:", nuevasFaltas);

    return nuevasFaltas;
  }

  getNuevoGolEnContra(golEnContra1: any[], golEnContra2: any[]) {
    const nuevosGolesEnContra = [
      ...golEnContra1.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo1Id,
      })),
      ...golEnContra2.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo2Id,
      })),

      /*...this.equipo1.golEnContra.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.golEnContra.map((golesEnContra: any) => ({
        ...golesEnContra,
        equipoId: this.equipo2Id
      }))*/
    ];
    console.log("Nuevos goles en contra", nuevosGolesEnContra);

    return nuevosGolesEnContra;
  }

  getNuevaSustitucion(sustituciones1: any[], sustituciones2: any[]) {
    const nuevaSustitucion = [
      ...sustituciones1.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo1Id,
      })),
      ...sustituciones2.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo2Id,
      })),
      /*...this.equipo1.sustituciones.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo1Id
      })),
      ...this.equipo2.sustituciones.map((sustitucion: any) => ({
        ...sustitucion,
        equipoId: this.equipo2Id
      }))*/
    ];
    console.log("Nueva Sustitucion", nuevaSustitucion);

    return nuevaSustitucion;
  }

  getNuevaTarjetaAmarilla(tarjetas1: any[], tarjetas2: any[]) {
    const nuevaTarjetaAmarilla = [
      ...tarjetas1
        .filter((tarjeta: any) => tarjeta.color === 1)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo1Id,
        })),
      ...tarjetas2
        .filter((tarjeta: any) => tarjeta.color === 1)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo2Id,
        })),

      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id  
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 1).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id  
      }))*/
    ];

    console.log("Nueva Tarjeta Amarilla", nuevaTarjetaAmarilla);

    return nuevaTarjetaAmarilla;
  }
  getNuevaTarjetaRoja(tarjetas1: any[], tarjetas2: any[]) {
    const nuevaTarjetaRoja = [
      ...tarjetas1
        .filter((tarjeta: any) => tarjeta.color === 2)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo1Id,
        })),
      ...tarjetas2
        .filter((tarjeta: any) => tarjeta.color === 2)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo2Id,
        })),

      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.gs.partidoFutbolDTO.equipo1Id
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 2).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.gs.partidoFutbolDTO.equipo2Id 
      })),*/
    ];
    console.log("Nueva Tarjeta Roja", nuevaTarjetaRoja);

    return nuevaTarjetaRoja;
  }
  getNuevaTarjetaAzul(tarjetas1: any[], tarjetas2: any[]) {
    const nuevaTarjetaAzul = [
      ...tarjetas1
        .filter((tarjeta: any) => tarjeta.color === 3)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo1Id,
        })),
      ...tarjetas2
        .filter((tarjeta: any) => tarjeta.color === 3)
        .map((tarjeta: any) => ({
          ...tarjeta,
          equipoId: this.equipo2Id,
        })),

      /*...this.equipo1.tarjetas.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo1Id  
      })),
      ...this.equipo2.tarjetas.filter((tarjeta: any) => tarjeta.color === 3).map((tarjeta: any) => ({
        ...tarjeta,
        equipoId: this.equipo2Id  
      }))*/
    ];
    console.log("Nueva Tarjeta Azul", nuevaTarjetaAzul);

    return nuevaTarjetaAzul;
  }

  getNuevaAsistencia(asistencia1: any[], asistencia2: any[]) {
    const nuevasAsistencias = [
      ...asistencia1.map((asistencias: any) => ({
        ...asistencias,
        equipoId: this.equipo1Id,
      })),
      ...asistencia2.map((asistencias: any) => ({
        ...asistencias,
        equipoId: this.equipo2Id,
      })),
    ];
    console.log("Nuevas aistencias", nuevasAsistencias);
    return nuevasAsistencias;
  }

  handleCambiarPuntaje(equipoId: number) {
    if (equipoId == this.equipo1Id) this.incrementScore("equipo1");
    else this.incrementScore("equipo2");
  }

  handleDisminuirPuntaje(equipoId: number) {
    if (equipoId == this.equipo1Id) this.decrementScore("equipo1");
    else this.decrementScore("equipo2");
  }

  //Actualiza el marcador contrario cuando es gol en contra:
  handleCambiarPuntajeEnContra(equipoId: number) {
    if (equipoId == this.equipo2Id) this.incrementScore("equipo1");
    else this.incrementScore("equipo2");
  }

  handleDisminuirPuntajeEnContra(equipoId: number) {
    if (equipoId == this.equipo2Id) this.decrementScore("equipo1");
    else this.decrementScore("equipo2");
  }

  eliminarPartido() {
    console.log(`Inicio eliminacion de partido ID=${this.gs.partidoId}`);
    this.partidoService.deletePartido(this.gs.partidoId).subscribe((data) => {
      this.onGuardarExitoso.emit();
      this.gs.emitUpdatePartidos();
    });
  }

  inicializarEliminarDetalles() {
    this.partidoEquipo1DetDel = {
      goles: [],
      tarjetas: [],
      /*tarjetasAmarillas: [],
      tarjetasRojas: [],
      tarjetasAzules: [],*/
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: [], //asistencia
    };

    this.partidoEquipo2DetDel = {
      goles: [],
      tarjetas: [],
      /*tarjetasAmarillas: [],
      tarjetasRojas: [],
      tarjetasAzules: [],*/
      faltas: [],
      alineacion: [],
      sustituciones: [],
      golEnContra: [],
      asistencias: [], //asistencias
    };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
