import { Component, Input } from '@angular/core';
import {ADMIN_SIDEBAR, SidebarItem} from './sidebar.items';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Input() items: SidebarItem[] | null = [];

  constructor(
    private router: Router
  ){}

  isActive(route: string){
    return this.router.isActive(route, {
      paths: 'subset',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored',
    });
  }

  navigate(item: SidebarItem){
    this.router.navigateByUrl(item.route);
  }
}
