import { TestBed } from '@angular/core/testing';

import { SnavService } from './snav.service';

describe('SnavService', () => {
  let service: SnavService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SnavService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
