import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefereeDashboard } from './referee-dashboard';

describe('RefereeDashboard', () => {
  let component: RefereeDashboard;
  let fixture: ComponentFixture<RefereeDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RefereeDashboard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefereeDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
