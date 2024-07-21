import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-campeonato',
  templateUrl: './menu-campeonato.component.html',
  styleUrls: ['./menu-campeonato.component.css']
})
export class MenuCampeonatoComponent {
  constructor(private router: Router) {}
  navigateToMenu2() {
    this.router.navigate(['/menu2']);
  }
}

