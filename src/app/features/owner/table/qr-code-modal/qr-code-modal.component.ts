import { Component, Inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import * as QRCode from 'qrcode';
import { environment } from '../../../../../environments/environment';

@Component({
    selector: 'app-qr-code-modal',
    standalone: true,
    imports: [CommonModule, MatIconModule],
    templateUrl: './qr-code-modal.component.html',
    styleUrl: './qr-code-modal.component.css'
})
export class QrCodeModalComponent implements AfterViewInit {
    qrData: string = '';
    @ViewChild('qrCanvas', { static: false }) qrCanvas!: ElementRef<HTMLCanvasElement>;

    constructor(
        public dialogRef: MatDialogRef<QrCodeModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { tableId: number; tableName: string }
    ) {
        // Lấy domain từ file environment.ts để tự động chuyển theo Môi trường
        this.qrData = `${environment.feUrl}/customer/dashboard?tableId=${this.data.tableId}`;
    }

    ngAfterViewInit() {
        if (this.qrCanvas && this.qrCanvas.nativeElement) {
            QRCode.toCanvas(this.qrCanvas.nativeElement, this.qrData, {
                width: 256,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                }
            }, (error: any) => {
                if (error) console.error(error);
            });
        }
    }

    closeModal() {
        this.dialogRef.close();
    }

    downloadQrCode() {
        if (this.qrCanvas && this.qrCanvas.nativeElement) {
            const url = this.qrCanvas.nativeElement.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = url;
            link.download = `QR_Code_Ban_${this.data.tableName}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
}
