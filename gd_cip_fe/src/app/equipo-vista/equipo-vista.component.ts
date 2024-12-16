import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { forkJoin, Subject, takeUntil, switchMap, of, map } from 'rxjs';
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
  team = { name: '', wins: 0, draws: 0, losses: 0, image: '/assets/soccer-ball.jpg' };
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
          return forkJoin([
            of(this.loadEquipoData()), 
            this.loadJugadorData(),
            this.loadPartidoData()
            
          ]);
          
        })
      )
      .subscribe({
        next: () => console.log('Datos cargados correctamente'),
        error: (err) => console.error('Error al cargar los datos:', err)
      });
  }

  loadEquipoData() {
    const selectedTeam = this.clasificacionService.getSelectedTeam();
    console.log('equipos', selectedTeam)
    if (selectedTeam) {
      this.team = {
        name: selectedTeam.name,
        wins: selectedTeam.wins,
        draws: selectedTeam.draws,
        losses: selectedTeam.loses,
        image: '/assets/soccer-ball.jpg'
      };
    }
  }

  loadJugadorData() {
    const selectedTeam = this.clasificacionService.getSelectedTeam();
    if (!selectedTeam) return of([]); // Retornar observable vacío si no hay equipo seleccionado

    const equipoId = selectedTeam.id;

    // Obtén los partidos del campeonato seleccionado
    return this.partidosService.getPartidosByCampeonato(this.campeonatoId).pipe(
        switchMap(partidosDelCampeonato => {
            const partidoIds = partidosDelCampeonato.map(p => p.id);

            // Obtener los jugadores del equipo
            return this.equipoVistaService.getJugadoresData().pipe(
                switchMap(allJugadores => {
                    const jugadoresEquipo = allJugadores.filter(j => j.equipoID === equipoId);
                    if (jugadoresEquipo.length === 0) {
                        this.players = [];
                        return of([]);
                    }

                    // Obtener los detalles de cada jugador usando forkJoin
                    const jugadorObservables = jugadoresEquipo.map(j =>
                        this.equipoVistaService.getJugadorById(j.id)
                    );

                    return forkJoin(jugadorObservables).pipe(
                        switchMap(jugadoresData => {
                            // Mapear jugadores con sus datos básicos
                            this.players = jugadoresEquipo.map((jugadorEquipo) => {
                                const jugadorData = jugadoresData.find(j => j.id === jugadorEquipo.id);
                                return {
                                    id: jugadorEquipo.id,
                                    icon: '/assets/perfil.jpg',
                                    name: jugadorData ? jugadorData.name : 'Desconocido',
                                    nrocamiseta: jugadorData ? jugadorData.number : '',
                                    posicion: jugadorData ? `|${jugadorData.position}` : '',
                                    goals: 0, matches: 0, yellowCards: 0, redCards: 0,
                                    blueCards: 0, fouls: 0, assists: 0
                                };
                            });

                            //Cargar datos de cada partido para el equipo
                            const partidoObservables = partidoIds.map(partidoId =>
                                this.equipoVistaService.getPartidoData(partidoId, equipoId)
                            );

                            return forkJoin(partidoObservables).pipe(
                                map(partidoDataArray => {
                                  
                                    // Combinar datos de todos los partidos del campeonato
                                    const datosCombinados = partidoDataArray.reduce((acc, data) => {
                                        acc.goles.push(...data.goles);
                                        acc.jugadasPartido.push(...data.jugadasPartido);
                                        acc.tarjetasAmarillas.push(...data.tarjetasAmarillas);
                                        acc.tarjetasRojas.push(...data.tarjetasRojas);
                                        acc.tarjetasAzules.push(...data.tarjetasAzules);
                                        acc.faltas.push(...data.faltas);
                                        acc.alineacion.push(...data.alineacion);
                                        
                                        return acc;
                                    }, {
                                      goles: [] as Gol[], 
                                      jugadasPartido: [] as JugadaPartido[],
                                      tarjetasAmarillas: [] as Tarjeta[],
                                      tarjetasRojas: [] as Tarjeta[],
                                      tarjetasAzules: [] as Tarjeta[],
                                      faltas: [] as Falta[],
                                      alineacion: [] as Alineacion []
                                    });

                                    console.log('partidos detalles', datosCombinados)

                                    // Actualizar estadísticas de los jugadores
                                    this.players.forEach(player => {
                                        player.goals = datosCombinados.goles.filter(gol => gol.jugadorId === player.id).length;
                                        player.matches = datosCombinados.alineacion.filter(jugada => jugada.jugadorId === player.id).length;
                                        player.yellowCards = datosCombinados.tarjetasAmarillas.filter(tarjeta => tarjeta.jugadorId === player.id).length;
                                        player.redCards = datosCombinados.tarjetasRojas.filter(tarjeta => tarjeta.jugadorId === player.id).length;
                                        player.blueCards = datosCombinados.tarjetasAzules.filter(tarjeta => tarjeta.jugadorId === player.id).length;
                                        player.fouls = datosCombinados.faltas.filter(falta => falta.jugadorId === player.id).length;
                                        player.assists = datosCombinados.goles.filter(gol => gol.asistenciaId === player.id).length;
                                    });

                                    return [];
                                })
                            );
                        })
                    );
                })
            );
        }),
        takeUntil(this.destroy$)
    );
}


  

  loadPartidoData() {
    const selectedTeam = this.clasificacionService.getSelectedTeam();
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

