import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-table-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule
  ],
  templateUrl: './add-table-modal.component.html',
  styleUrl: './add-table-modal.component.css'
})
export class AddTableModalComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<AddTableModalComponent>);
  public data: any = inject(MAT_DIALOG_DATA, { optional: true });

  tableForm: FormGroup = this.fb.group({
    name: [this.data?.name || '', [Validators.required, Validators.minLength(1)]]
  });

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (this.tableForm.valid) {
      this.dialogRef.close(this.tableForm.value);
    }
  }
}
