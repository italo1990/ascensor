import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElevatorCabin } from './elevator-cabin';

describe('ElevatorCabin', () => {
  let component: ElevatorCabin;
  let fixture: ComponentFixture<ElevatorCabin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElevatorCabin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ElevatorCabin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
