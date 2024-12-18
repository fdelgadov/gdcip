import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { forkJoin, Subject, takeUntil, switchMap, of, map, EMPTY, from, mergeMap, toArray } from 'rxjs';
import { ClasificacionService } from '../services/clasificacion.service';
import { Alineacion, EquipoVistaService, Falta, Gol, JugadaPartido, Jugador, Partido, Tarjeta } from '../services/equipo-vista.service';
import { PartidosService } from '../services/partidos.service';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/lista-campeonatos.service';

@Component({
  selector: 'app-equipo-vista',
  templateUrl: './equipo-vista.component.html',
  styleUrls: ['./equipo-vista.component.css']
})
export class EquipoVistaComponent implements OnInit, OnDestroy {


  @Input() campeonato!: Campeonato;
  private campeonatoId!: number;
  private destroy$ = new Subject<void>();

  selectedView: string = 'admin';
  team = { name: '', wins: 0, draws: 0, losses: 0, image: '/assets/team1-icon.png' };
  players: any[] = [];
  matches: any[] = [];
  

  constructor(
    private clasificacionService: ClasificacionService,
    private gs: GlobalService,
    private location: Location,
    private equipoVistaService: EquipoVistaService,
    private partidosService: PartidosService
  ) {}

  ngOnInit(): void {
    let selectedTeam: any;

    this.gs.campeonatoSelected$
      .pipe(
        takeUntil(this.destroy$),
        switchMap(id => {
          if (id === -1) {
            console.warn('ID de campeonato no disponible');
            return of([]); 
          }
          this.campeonatoId = id;
          console.log('ID recibido en EquipoVistaComponent:', id); 
          selectedTeam = this.clasificacionService.getSelectedTeam();
          if (!selectedTeam) return EMPTY;
          
          return forkJoin({
            equipoData: of(this.loadEquipoData(selectedTeam)),
            jugadorData: this.loadJugadorData(selectedTeam),
            partidoData: this.loadPartidoData(selectedTeam)
          });
          
        })
      )
      .subscribe({
        next: () => console.log('Datos cargados correctamente'),
        error: (err) => console.error('Error al cargar los datos:', err)
      });
  }

  loadEquipoData(selectedTeam: any) {
    //const selectedTeam = this.clasificacionService.getSelectedTeam();

    

    console.log('equipos', selectedTeam)
    if (selectedTeam) {
      this.team = {
        name: selectedTeam.name,
        wins: selectedTeam.wins,
        draws: selectedTeam.draws,
        losses: selectedTeam.loses,
        image: '/assets/team1-icon.png'
      };
    }
  }

  loadJugadorData(selectedTeam: any) {
    if (!selectedTeam) return of([]); 
  
    const equipoId = selectedTeam.id;
  
    return this.equipoVistaService.getJugadoresData().pipe(
      map(allJugadores => {
        const jugadoresEquipo = allJugadores.filter(j => j.equipoID === equipoId);
  
        // Mapea jugadores sin necesidad de hacer múltiples llamadas a getJugadorById
        this.players = jugadoresEquipo.map(jugador => ({
          id: jugador.id,
          icon: '/assets/perfil.jpg',
          name: jugador.name || 'Desconocido',
          nrocamiseta: jugador.number || '',
          posicion: jugador && jugador.position ? `| ${jugador.position}` : '| Sin posicion',
          goals: 0, matches: 0, yellowCards: 0, redCards: 0,
          blueCards: 0, fouls: 0, assists: 0
        }));
  
        return jugadoresEquipo;
      }),
      switchMap(jugadoresEquipo => {
        // Llama a los partidos y procesa sus detalles
        return this.partidosService.getPartidosByCampeonato(this.campeonatoId).pipe(
          map(partidosDelCampeonato => {
            const partidoIds = partidosDelCampeonato.map(p => p.id);
  
            // Actualiza estadísticas de los jugadores
            this.updatePlayerStats(jugadoresEquipo, partidoIds, selectedTeam);
          })
        );
      })
    );
  }

//Nueva función para actualizar estadísticas
updatePlayerStats(jugadores: any[], partidoIds: number[], selectedTeam: any) {
  // Filtrar partidos donde participa el equipo seleccionado
  this.equipoVistaService.getAllPartidosByCampeonato(this.campeonatoId).pipe(
    map(partidos => partidos.filter(p => p.equipo1Id === selectedTeam.id || p.equipo2Id === selectedTeam.id)),
    map(partidosFiltrados => partidosFiltrados.map(p => p.id)), 
    mergeMap(filtradosIds => 
      from(filtradosIds).pipe(
        mergeMap(id => this.equipoVistaService.getPartidoData(id, selectedTeam.id), 5),
        toArray()
      )
    ),
    map(partidoDataArray => this.combinarPartidoData(partidoDataArray)) 
  ).subscribe(datosCombinados => {
    // Actualizar estadísticas de los jugadores
    this.players.forEach(player => {
      player.goals = datosCombinados.goles.filter((gol: { jugadorId: any; }) => gol.jugadorId === player.id).length;
      player.matches = datosCombinados.alineacion.filter((jugada: { jugadorId: any; }) => jugada.jugadorId === player.id).length;
      player.yellowCards = datosCombinados.tarjetasAmarillas.filter((tarjeta: { jugadorId: any; }) => tarjeta.jugadorId === player.id).length;
      player.redCards = datosCombinados.tarjetasRojas.filter((tarjeta: { jugadorId: any; }) => tarjeta.jugadorId === player.id).length;
      player.blueCards = datosCombinados.tarjetasAzules.filter((tarjeta: { jugadorId: any; }) => tarjeta.jugadorId === player.id).length;
      player.fouls = datosCombinados.faltas.filter((falta: { jugadorId: any; }) => falta.jugadorId === player.id).length;
      player.assists = datosCombinados.goles.filter((gol: { asistenciaId: any; }) => gol.asistenciaId === player.id).length;
    });
  });
}



  combinarPartidoData(partidoDataArray: any[]) {
    return partidoDataArray.reduce((acc, data) => {
      acc.goles.push(...data.goles);
      acc.jugadasPartido.push(...data.jugadasPartido);
      acc.tarjetasAmarillas.push(...data.tarjetasAmarillas);
      acc.tarjetasRojas.push(...data.tarjetasRojas);
      acc.tarjetasAzules.push(...data.tarjetasAzules);
      acc.faltas.push(...data.faltas);
      acc.alineacion.push(...data.alineacion);
      return acc;
    }, {
      goles: [], jugadasPartido: [], tarjetasAmarillas: [],
      tarjetasRojas: [], tarjetasAzules: [], faltas: [], alineacion: []
    });
  }
  

  loadPartidoData(selectedTeam: any) {
    //const selectedTeam = this.clasificacionService.getSelectedTeam();
    if (!selectedTeam) return of([]); 

    const equipoNombre = selectedTeam.name;
    return this.partidosService.getPartidosByCampeonato(this.campeonatoId).pipe(
      
      takeUntil(this.destroy$),
      
      switchMap(data => {
        
        this.matches = data
        
          .filter(match => match.equipo1 && match.equipo2 &&
            (match.equipo1.nombre === equipoNombre || match.equipo2.nombre === equipoNombre))
          .map(match => ({
            
            ...match,
            equipo1: { ...match.equipo1, icon1: '/assets/team1-icon.png' },
            equipo2: { ...match.equipo2, icon2: '/assets/team2-icon.png' } 
          }
        ));
        console.log('partidos del equipo', this.matches)
        return of([]);
        
      })
    );
  }

  goBack(): void {
    this.location.back();
  }

  onRadioChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.selectedView = inputElement.value;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

