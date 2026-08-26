import { Component } from '@angular/core';
import { filter, map, Observable, startWith } from 'rxjs';
import { ADMIN_SIDEBAR, CHAMPIONSHIP_SIDEBAR, SidebarItem } from '../sidebar/sidebar.items';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-app-layout',
  templateUrl: './app-layout.component.html',
  styleUrls: ['./app-layout.component.css']
})
export class AppLayoutComponent {
  sidebarItems$: Observable<SidebarItem[]>;

  constructor(
    private router: Router,
  ) {
    this.sidebarItems$ = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url.startsWith('/championship') ? CHAMPIONSHIP_SIDEBAR : ADMIN_SIDEBAR),
      startWith(ADMIN_SIDEBAR)
    )
  }
}
