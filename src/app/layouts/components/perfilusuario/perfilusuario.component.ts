import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FileService } from 'src/app/services/api/file.service';
import { PersonaService } from 'src/app/services/api/persona.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatDialogModule } from '@angular/material/dialog';
import { fadeInUp400ms } from '@vex/animations/fade-in-up.animation';
import { stagger40ms } from '@vex/animations/stagger.animation';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { VexPageLayoutContentDirective } from '@vex/components/vex-page-layout/vex-page-layout-content.directive';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { VexBreadcrumbsComponent } from '@vex/components/vex-breadcrumbs/vex-breadcrumbs.component';
import { VexPageLayoutHeaderDirective } from '@vex/components/vex-page-layout/vex-page-layout-header.directive';
import { VexPageLayoutComponent } from '@vex/components/vex-page-layout/vex-page-layout.component';
import { MatInputModule } from '@angular/material/input';
import { MatSliderModule } from '@angular/material/slider'; 
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TutorService } from 'src/app/services/api/tutor.service';
import { User } from 'src/app/dbinterfaces/usr';
import { UserService } from 'src/app/services/api/usr.service';
import { MatDividerModule } from '@angular/material/divider';
import Swal from 'sweetalert2';

/**
 * By Likedimi-Team. All rights reserved. [2024]
 * =============================================
 * This component is responsible for managing tutors (Tutores) within the system.
 * It includes functionalities for displaying, filtering, creating, updating, and managing 
 * tutor records. The component also integrates with various services to perform 
 * CRUD operations and handle file downloads.
 * 
 * Features:
 * - Displays a paginated, sortable list of tutors.
 * - Provides filtering and column visibility toggling.
 * - Supports creating, updating, and deleting tutor records.
 * - Integrates with IndexedDB for user-specific settings and preferences.
 * - Allows downloading of tutor documents.
 */
@Component({
  selector: 'vex-perfilusuario',
  standalone: true,
  animations: [fadeInUp400ms, stagger40ms],
  templateUrl: './perfilusuario.component.html',
  styleUrl: './perfilusuario.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTooltipModule,
    MatIconModule,
    TranslateModule,
    VexPageLayoutComponent,
    VexPageLayoutHeaderDirective,
    VexPageLayoutContentDirective,
    MatButtonToggleModule,
    NgIf,
    MatMenuModule,
    MatTableModule,
    MatSortModule,
    MatCheckboxModule,
    MatPaginatorModule,
    FormsModule,
    MatDialogModule,
    MatSliderModule,
    MatSlideToggleModule,
    MatDividerModule
  ],
  providers: [
    TutorService,
    PersonaService,
    FileService,
    UserService
  ]
}) 
export class PerfilusuarioComponent implements OnInit, OnDestroy {

    public usr: User;
    public changePasswordForm: FormGroup;
    
    constructor(
      private _indexedDBService: IndexedDBService,
      private _userService: UserService,
      private cd: ChangeDetectorRef,
      private translate: TranslateService,
       private _fb: FormBuilder
    ){
      this.usr = new User(null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,null,null,null,null,null);
      
      this.changePasswordForm = this._fb.group({
        currentPassword: new FormControl('', Validators.required),
        newPassword: new FormControl('', Validators.required),
        confirmPassword: new FormControl('', Validators.required)
      });
    }

    ngOnDestroy(): void {
     
    }

    ngOnInit(): void {
      this.getUsrInfo();
    }

    getUsrInfo(){
      this._indexedDBService.getUsrId().subscribe(value => {
        this.usr.id_persona = String(value); this.usr.id_usr = String(value)
        this.getUsrById();
      });
      this._indexedDBService.getUsrFoto().subscribe(value => this.usr.foto = value);
      this._indexedDBService.getUsrName().subscribe(value => this.usr.nombre = value);
      this._indexedDBService.getUsrEmail().subscribe(value => this.usr.email = value);
    }

    getUsrById() {
      this._userService.getPersonaById({id_persona: this.usr.id_persona}).subscribe(
        (result: any) => {
          if(result && !result.code){
            this.usr = result;
            this.cd.markForCheck();
          }
        }
      );
    }

    onSubmitChangePassword() {

      if(this.changePasswordForm.invalid){
        this.changePasswordForm.markAllAsTouched();
        return;
      }

      Swal.fire({
        icon: "question",
        title: this.translate.instant("DESEA_CONTINUAR"),
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: this.translate.instant("ACEPTAR"),
        cancelButtonText: this.translate.instant("VOLVER")
      }).then((result) => {
        if(this.changePasswordForm.get('newPassword')?.value != this.changePasswordForm.get('confirmPassword')?.value) {
          Swal.fire({ 
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('DATOS_NO_COINCIDEN'),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });  
  
          return;
        } 
  
        this.usr.pass = this.changePasswordForm.get('currentPassword')?.value;
        this.usr.new_pass = this.changePasswordForm.get('newPassword')?.value;
        this.usr.new_pass_repeat = this.changePasswordForm.get('confirmPassword')?.value;
  
        if(this.usr.new_pass.length < 6 || this.usr.new_pass_repeat.length < 6) {
          Swal.fire({ 
            icon: 'error',
            title: this.translate.instant('ERROR'),
            text: this.translate.instant('PASS_6_CHARS'),
            showConfirmButton: true,
            confirmButtonText: this.translate.instant('ACEPTAR')
          });  
          return;
        } 
  
        this._userService.existsUsrPass(this.usr).subscribe(
          (result: any) => {
            if(result && result.code && result.code == 200 && result.exists == 'true') {
              this._userService.updateUsrPass(this.usr).subscribe(
                (result: any) => {
                  if(result && result.code && result.code == 200) {
                    
                    this.resetForm(this.changePasswordForm);
                    this.cd.markForCheck();
  
                    Swal.fire({ 
                      icon: 'success',
                      title: this.translate.instant('DATOS_GUARDADOS_CORRECTAMENTE'),
                      showConfirmButton: false,
                      timer: 1500
                    });  
  
                  } else {
                    Swal.fire({ 
                      icon: 'error',
                      title: this.translate.instant('ERROR'),
                      text:this.translate.instant('ERROR_CONTACT_ADMIN'),
                      showConfirmButton: true,
                      confirmButtonText: this.translate.instant('ACEPTAR')
                    });  
                  }
                }, (error: any) => {
                  Swal.fire({ 
                    icon: 'error',
                    title: this.translate.instant('ERROR'),
                    text:this.translate.instant('ERROR_CONTACT_ADMIN'),
                    showConfirmButton: true,
                    confirmButtonText: this.translate.instant('ACEPTAR')
                  });  
                }
              );
            } else if(result && result.code && result.code == 404 && result.exists == 'false'){
              Swal.fire({ 
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text:this.translate.instant('CONTRASENYA_ACTUAL_INCORRECTA'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });  
            } else {
              Swal.fire({ 
                icon: 'error',
                title: this.translate.instant('ERROR'),
                text:this.translate.instant('ERROR_CONTACT_ADMIN'),
                showConfirmButton: true,
                confirmButtonText: this.translate.instant('ACEPTAR')
              });  
            }
          }, (error: any) => {
            Swal.fire({ 
              icon: 'error',
              title: this.translate.instant('ERROR'),
              text:this.translate.instant('ERROR_CONTACT_ADMIN'),
              showConfirmButton: true,
              confirmButtonText: this.translate.instant('ACEPTAR')
            });  
          }
        );
      });
    }

    resetForm(form: FormGroup) {
      form.reset();
      Object.keys(form.controls).forEach(key => {
        form.controls[key].setErrors(null);
      });
    }
}