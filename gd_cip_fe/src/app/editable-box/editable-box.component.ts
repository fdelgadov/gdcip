import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-editable-box',
  templateUrl: './editable-box.component.html',
  styleUrls: ['./editable-box.component.css']
})
export class EditableBoxComponent {
  @Input() title: string = '';
  @Input() items: string[] = [];
  @Output() itemsChange = new EventEmitter<string[]>();
  isOpen: boolean = false;

  addItem() {
    this.isOpen = true;
    this.items.push('');
    this.updateItems();
    
  }

  updateItems() {
    this.itemsChange.emit(this.items);
  }
  toggle() {
    this.isOpen = !this.isOpen;
  }
}
