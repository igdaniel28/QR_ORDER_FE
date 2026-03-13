import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashierPaymentModalComponent } from './cashier-payment-modal.component';

describe('CashierPaymentModalComponent', () => {
  let component: CashierPaymentModalComponent;
  let fixture: ComponentFixture<CashierPaymentModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CashierPaymentModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashierPaymentModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
