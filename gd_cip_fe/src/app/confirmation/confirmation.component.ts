import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.css']
})
export class ConfirmationComponent {
  @Input() message: string = 'Action confirmed!'; // Mensaje por defecto
  @Input() type: string = 'info'; // Tipo de alerta (info, success, warning, etc.)
  visible: boolean = false; // Controla si el mensaje es visible o no

  ngOnInit(): void {}

  show(message : string): void {
    this.message = message;
    this.visible = true;
    // Ocultar el mensaje después de 3 segundos
    setTimeout(() => {
      this.visible = false;
    }, 3000);
  }
}
