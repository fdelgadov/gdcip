import { Component} from '@angular/core';
import { RoleService } from './services/role.service';



@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent{
  constructor(private roleService: RoleService) {}

  ngOnInit(): void {
    // Inicializa el rol del usuario cuando se carga la aplicación
    //this.roleService.initializeUserRole();
  }

  title = 'gd_cip_fe';
}
