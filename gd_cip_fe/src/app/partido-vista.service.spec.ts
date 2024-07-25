import { TestBed } from '@angular/core/testing';

import { PartidoVistaService } from './partido-vista.service';

describe('PartidoVistaService', () => {
  let service: PartidoVistaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PartidoVistaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
