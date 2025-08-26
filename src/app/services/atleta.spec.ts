import { TestBed } from '@angular/core/testing';

// CORRIGIDO: Importamos a classe 'AtletaService' do ficheiro correto
import { AtletaService } from './atleta';

describe('AtletaService', () => {
  let service: AtletaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    // CORRIGIDO: Injetamos o 'AtletaService'
    service = TestBed.inject(AtletaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});