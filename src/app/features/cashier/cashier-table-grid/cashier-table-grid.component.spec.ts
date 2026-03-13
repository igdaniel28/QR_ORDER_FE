import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashierTableGridComponent } from './cashier-table-grid.component';

describe('CashierTableGridComponent', () => {
  let component: CashierTableGridComponent;
  let fixture: ComponentFixture<CashierTableGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CashierTableGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashierTableGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
