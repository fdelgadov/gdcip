import { TestBed } from '@angular/core/testing';

import { EditResultService } from './edit-result.service';

describe('EditResultService', () => {
  let service: EditResultService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EditResultService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
