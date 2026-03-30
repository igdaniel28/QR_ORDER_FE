import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffOrderModalComponent } from './staff-order-modal.component';

describe('StaffOrderModalComponent', () => {
  let component: StaffOrderModalComponent;
  let fixture: ComponentFixture<StaffOrderModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffOrderModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffOrderModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
