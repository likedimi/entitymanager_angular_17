import { Component, Inject, AfterViewInit, ElementRef } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-image-dialog',
  standalone: true,
  templateUrl: './image.component.html',
  styleUrls: ['./image.component.scss'],
  imports: [
    MatDividerModule
  ]
})
export class ImageDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ImageDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { imageUrl: string, num_persona: string, nombre: string }
  ) {}

  // Handles image loading errors
  setImageOnError(event: any) {
    const target = event.target as HTMLImageElement;
    target.src = '/assets/img/avatars/profile_alt.png';
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}
