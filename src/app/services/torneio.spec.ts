import { TestBed } from '@angular/core/testing';

import { Torneio } from './torneio';

describe('Torneio', () => {
  let service: Torneio;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Torneio);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
