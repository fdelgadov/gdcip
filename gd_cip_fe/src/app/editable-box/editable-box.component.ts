import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-editable-box',
  templateUrl: './editable-box.component.html',
  styleUrls: ['./editable-box.component.css']
})
export class EditableBoxComponent {
  @Input() title: string = '';
  @Input() items: any[] = [];
  @Input() isCardBox: boolean = false;
  @Output() itemsChange = new EventEmitter<any[]>();
  isOpen: boolean = false;

  addItem() {
    if (this.isOpen == true) {
      this.toggle();
    }
    this.items.push(this.isCardBox ? { type: 'amarilla', description: '' } : '');
    this.updateItems();
  }

  updateItems() {
    this.itemsChange.emit(this.items);
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }

  changeCardType(index: number, direction: number) {
    const types = ['amarilla', 'roja', 'azul'];
    let currentIndex = types.indexOf(this.items[index].type);
    currentIndex = (currentIndex + direction + types.length) % types.length;
    this.items[index].type = types[currentIndex];
    this.updateItems();
  } 
  
  getCardClass(type: string) {
    switch(type) {
      case 'amarilla':
        return 'text-warning bi bi-square-fill';
      case 'roja':
        return 'text-danger bi bi-square-fill';
      case 'azul':
        return 'text-primary bi bi-square-fill';
      default:
        return '';
    }
  }
}
