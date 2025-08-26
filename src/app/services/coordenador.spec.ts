import { TestBed } from '@angular/core/testing';

import { Coordenador } from './coordenador';

describe('Coordenador', () => {
  let service: Coordenador;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Coordenador);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
