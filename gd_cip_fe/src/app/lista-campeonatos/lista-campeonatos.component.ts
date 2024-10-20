import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { CampeonatoService, Campeonato } from '../services/campeonato.service';
import { Equipo, EquipoService } from '../services/equipo.service';
import { EquipoCampeonatoService } from '../services/equipo-campeonato.service';


@Component({
  selector: 'app-lista-campeonatos',
  templateUrl: './lista-campeonatos.component.html',
  styleUrls: ['./lista-campeonatos.component.css']
})
export class ListaCampeonatosComponent implements OnInit {
  @ViewChild('campeonatoDialog') campeonatoDialog!: TemplateRef<any>;
  @ViewChild('seleccionarEquiposDialog') seleccionarEquiposDialog!: TemplateRef<any>;

  @Input() esAdministrador: boolean = true;
  nuevoCampeonatoOpen = false;

  nombreCamp = "Vacio";

  //@Input() esAdministrador: boolean = true;

  campeonatos: Campeonato[] = [];
  filteredCampeonatos: Campeonato[] = [];
  searchTerm: string = '';
  campeonatoForm: FormGroup;
  equipoForm: FormGroup;
  equipos: Equipo[] = [];
  isEditing: boolean = false;
  currentCampeonatoId?: number;
  equiposForm: FormGroup;
  

  desplegablesCampeonatos: boolean[] = [];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private router: Router,
    private equipoService: EquipoService,
    private CampeonatoService: CampeonatoService,
    private route: ActivatedRoute,
    private equipoCampeonatoService: EquipoCampeonatoService,
  ) {
    this.campeonatoForm = this.fb.group({
      tituloCampeonato: [''],
      tipoCampeonato: [''],
      fechaInicio: [''],
      fechaFin: [''],
      organizadorNombre: [''],
      organizadorEmail: [''],
      organizadorNumero: [''],
      tituloHonorifico: [''],
    });

    this.equiposForm = this.fb.group({
      equipos: [[]],
    });

    this.equipoForm = this.fb.group({
      email: [''],
      nombre: [''],
      entrenador: [''],
      delegadoNombre1: [''],
      delegadoTelefono1: [''],
      delegadoNombre2: [''],
      delegadoTelefono2: [''],
      delegadoNombre3: [''],
      delegadoTelefono3: [''],
      delegadoNombre4: [''],
      delegadoTelefono4: [''],
      delegadoNombre5: [''],
      delegadoTelefono5: [''],
    });
  }

  ngOnInit(): void {
    this.loadCampeonato();
    this.loadEquipos();

  }

  navigateToMenu2(id: number) {
    console.log(id);
    this.router.navigate(['/menu2'], { queryParams: { id: id.toString() } });
  }

  loadCampeonato(): void {
    this.CampeonatoService.getCampeonatos().subscribe(campeonatos => {
      console.log(campeonatos);
      this.campeonatos = campeonatos;

      this.desplegablesCampeonatos = new Array(this.campeonatos.length).fill(false);
      console.log(this.desplegablesCampeonatos);
      this.filteredCampeonatos = campeonatos
    });
  }

  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      console.log(equipos);
      this.equipos = equipos; // Asigna la respuesta a la lista de equipos
      // Inicializar el FormGroup para cada equipo
      this.equiposForm = this.fb.group({});
      this.equipos.forEach(equipo => {
          this.equiposForm.addControl(equipo.id!.toString(), this.fb.control(false)); // Asegúrate de que el ID sea una cadena
      });
    }, (error) => {
      console.error('Error al cargar los equipos', error); // Manejo de errores
    });
  }

  //Metodos de Dialogo
  openAddCampeonatoDialog(): void {
    this.isEditing = false;
    this.campeonatoForm.reset();
    this.dialog.open(this.campeonatoDialog);
  }

  openEditCampeonatoDialog(campeonato: Campeonato): void {
    this.isEditing = true;
    this.currentCampeonatoId = campeonato.id;
    this.campeonatoForm.patchValue(campeonato);
    this.dialog.open(this.campeonatoDialog);
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }

  //Manipulacion de Campeonatos
  saveCampeonato(): void {
    if (this.isEditing && this.currentCampeonatoId !== undefined) {
      const updateCampeonato: Campeonato = { id: this.currentCampeonatoId, ...this.campeonatoForm.value };
      this.CampeonatoService.updateCampeonato(updateCampeonato).subscribe(() => {
        this.loadCampeonato();
        this.dialog.closeAll();
      });
    } else {
      const newCampeonato: Campeonato = { ...this.campeonatoForm.value };
      this.CampeonatoService.addCampeonato(newCampeonato).subscribe(() => {
        this.loadCampeonato();
        this.dialog.closeAll();
      });
    }
  }


  filterCampeonatos(): void {
    this.filteredCampeonatos = this.campeonatos.filter(campeonato =>
      campeonato.tituloCampeonato.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  //Dialog para seleccionar equipos
  // Declaración del array para almacenar los equipos seleccionados
  selectedEquipos: number[] = [];

  onCheckboxChange(event: any, id: number) {
    const checked = event.target.checked;
    if (checked) {
      this.selectedEquipos.push(id);
    } else {
      const index = this.selectedEquipos.indexOf(id);
      if (index > -1) {
        this.selectedEquipos.splice(index, 1);
      }
    }
  }

  // Dialog para seleccionar equipos
  openSeleccionarEquiposDialog(): void {
    this.dialog.open(this.seleccionarEquiposDialog, {
      width: '500px',
    });
  }

  closeSeleccionarEquiposDialog(): void {
    this.equiposForm.reset();
    this.selectedEquipos = [];  // Reiniciar el array de equipos seleccionados al cerrar el diálogo
    this.dialog.closeAll();
  }

  addEquiposToCampeonato(): void {
    // Aquí obtienes los IDs de los equipos seleccionados desde el array
    console.log('Equipos seleccionados:', this.selectedEquipos);

    // Lógica para el service
    //this.equipoCampeonatoService.saveAll

    this.closeSeleccionarEquiposDialog();
  }


}
