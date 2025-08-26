import { TestBed } from '@angular/core/testing';
import { EsporteService } from './esporte'; // Garanta que a importação está correta

describe('EsporteService', () => { // CORRIGIDO: O nome aqui deve ser o da classe de serviço
  let service: EsporteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EsporteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});