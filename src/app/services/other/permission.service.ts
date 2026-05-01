import { Injectable } from '@angular/core';
import * as localforage from 'localforage';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {
  // Variables internas para almacenar los permisos
  private er = new BehaviorSubject<boolean>(false);
  private ew = new BehaviorSubject<boolean>(false);
  private eu = new BehaviorSubject<boolean>(false);
  private ed = new BehaviorSubject<boolean>(false);

  private sr = new BehaviorSubject<boolean>(false);
  private sw = new BehaviorSubject<boolean>(false);
  private su = new BehaviorSubject<boolean>(false);
  private sd = new BehaviorSubject<boolean>(false);

  private ar = new BehaviorSubject<boolean>(false);
  private aw = new BehaviorSubject<boolean>(false);
  private au = new BehaviorSubject<boolean>(false);
  private ad = new BehaviorSubject<boolean>(false);

  private ir = new BehaviorSubject<boolean>(false);
  private iw = new BehaviorSubject<boolean>(false);
  private iu = new BehaviorSubject<boolean>(false);
  private id = new BehaviorSubject<boolean>(false);

  constructor() {}

  // Método para cargar los permisos desde localforage
  public loadPermissions(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      try {
        combineLatest([
          this.getPermissionFromLocalForage('er', this.er),
          this.getPermissionFromLocalForage('ew', this.ew),
          this.getPermissionFromLocalForage('eu', this.eu),
          this.getPermissionFromLocalForage('ed', this.ed),
          this.getPermissionFromLocalForage('sr', this.sr),
          this.getPermissionFromLocalForage('sw', this.sw),
          this.getPermissionFromLocalForage('su', this.su),
          this.getPermissionFromLocalForage('sd', this.sd),
          this.getPermissionFromLocalForage('ar', this.ar),
          this.getPermissionFromLocalForage('aw', this.aw),
          this.getPermissionFromLocalForage('au', this.au),
          this.getPermissionFromLocalForage('ad', this.ad),
          this.getPermissionFromLocalForage('ir', this.ir),
          this.getPermissionFromLocalForage('iw', this.iw),
          this.getPermissionFromLocalForage('iu', this.iu),
          this.getPermissionFromLocalForage('id', this.id),
        ]).subscribe(() => {
          resolve(true);  // Los permisos se han cargado correctamente
        });
      } catch (error) {
        reject(error);  // Hubo un error al cargar los permisos
      }
    });
  }

  // Método para actualizar permisos cuando se hace login exitoso
  public setPermission(key: string, value: boolean): void {

    switch (key) {
      case 'er':
        this.er.next(value);
        break;
      case 'ew':
        this.ew.next(value);
        break;
      case 'eu':
        this.eu.next(value);
        break;
      case 'ed':
        this.ed.next(value);
        break;
      case 'sr':
        this.sr.next(value);
        break;
      case 'sw':
        this.sw.next(value);
        break;
      case 'su':
        this.su.next(value);
        break;
      case 'sd':
        this.sd.next(value);
        break;
      case 'ar':
        this.ar.next(value);
        break;
      case 'aw':
        this.aw.next(value);
        break;
      case 'au':
        this.au.next(value);
        break;
      case 'ad':
        this.ad.next(value);
        break;
      case 'ir':
        this.ir.next(value);
        break;
      case 'iw':
        this.iw.next(value);
        break;
      case 'iu':
        this.iu.next(value);
        break;
      case 'id':
        this.id.next(value);
        break;
      default:
        console.error(`Permiso desconocido: ${key}`);
    }

    localforage.setItem(key, value);
  }

  // Obtener permisos desde localforage y almacenarlos en el BehaviorSubject correspondiente
  private getPermissionFromLocalForage(key: string, subject: BehaviorSubject<boolean>): Observable<boolean> {
    return new Observable(observer => {
      localforage.getItem(key).then((value: boolean) => {
        subject.next(value || false);
        observer.next(value || false);
        observer.complete();
      }).catch((error) => {
        console.error(`Error al obtener el permiso ${key} desde localforage`, error);
        observer.next(false);
        observer.complete();
      });
    });
  }

  // Método para verificar si el usuario tiene el permiso
  public hasPermission(modulo: string, accion: string): Observable<boolean> {
    switch (modulo) {
      case 'e':
        return this.getPermission(this.er.asObservable(), this.ew.asObservable(), this.eu.asObservable(), this.ed.asObservable(), accion);
      case 's':
        return this.getPermission(this.sr.asObservable(), this.sw.asObservable(), this.su.asObservable(), this.sd.asObservable(), accion);
      case 'a':
        return this.getPermission(this.ar.asObservable(), this.aw.asObservable(), this.au.asObservable(), this.ad.asObservable(), accion);
      case 'i':
        return this.getPermission(this.ir.asObservable(), this.iw.asObservable(), this.iu.asObservable(), this.id.asObservable(), accion);
      default:
        return new BehaviorSubject<boolean>(false).asObservable();
    }
  }

  private getPermission(
    read$: Observable<boolean>,
    write$: Observable<boolean>,
    update$: Observable<boolean>,
    disable$: Observable<boolean>,
    accion: string
  ): Observable<boolean> {
    return combineLatest([read$, write$, update$, disable$]).pipe(
      map(([read, write, update, disable]) => {
        switch (accion) {
          case 'r':
            return read;
          case 'w':
            return write;
          case 'u':
            return update;
          case 'd':
            return disable;
          default:
            return false;
        }
      })
    );
  }
}
