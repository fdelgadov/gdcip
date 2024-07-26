import { Component, OnInit, Input} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ListaCampeonatosService } from '../services/lista-campeonatos.service';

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

@Component({
  selector: 'app-lista-campeonatos',
  templateUrl: './lista-campeonatos.component.html',
  styleUrls: ['./lista-campeonatos.component.css']
})
export class ListaCampeonatosComponent implements OnInit{
  nombreCamp= "Vacio";

  //@Input() esAdministrador: boolean = true;

  campeonatos: Campeonato[] = [];

  constructor(
    private router: Router,
    private listaCampeonatosService: ListaCampeonatosService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.cargarCampeonatos();

  }

  navigateToMenu2(id: number) {
    console.log(id);
    this.router.navigate(['/menu2'], { queryParams: { id: id.toString() }});
  }
  
  cargarCampeonatos(): void {
    this.listaCampeonatosService.getCampeonatos().subscribe((campeonatos) => {
      this.campeonatos = campeonatos;
      console.log(this.campeonatos); // Verifica los datos recibidos en la consola
    }, error => {
      console.error('Error al cargar campeonatos:', error);
    });
  }
  

}
