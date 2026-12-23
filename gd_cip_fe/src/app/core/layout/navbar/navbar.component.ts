import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService as JwtService } from 'src/app/core/auth/services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  userPictureRoute: string = ''
  username: string = ''

  constructor(
    private router: Router,
    private jwtAuth: JwtService,
  ){}

  logout(){
    this.jwtAuth.logout()
    this.router.navigate(['/user-login'])
  }
}
