import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CustomerFooterComponent } from '../../features/customer/components/customer-footer/customer-footer.component';

@Component({
    selector: 'app-customer-layout',
    standalone: true,
    imports: [RouterOutlet, CustomerFooterComponent],
    templateUrl: './customer-layout.component.html',
    styleUrl: './customer-layout.component.css'
})
export class CustomerLayoutComponent {
    // Fake dữ liệu bàn - sau này sẽ lấy từ API
    tableName: string = 'VIP 1';
}
