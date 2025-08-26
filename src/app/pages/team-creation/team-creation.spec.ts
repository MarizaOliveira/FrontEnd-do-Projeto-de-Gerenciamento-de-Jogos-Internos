import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamCreation } from './team-creation';

describe('TeamCreation', () => {
  let component: TeamCreation;
  let fixture: ComponentFixture<TeamCreation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamCreation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamCreation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
