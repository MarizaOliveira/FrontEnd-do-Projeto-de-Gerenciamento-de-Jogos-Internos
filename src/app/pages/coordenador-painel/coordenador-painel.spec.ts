import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CoordenadorPainel } from './coordenador-painel';

describe('CoordenadorPainel', () => {
  let component: CoordenadorPainel;
  let fixture: ComponentFixture<CoordenadorPainel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoordenadorPainel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CoordenadorPainel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
