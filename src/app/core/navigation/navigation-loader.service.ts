import { Injectable } from '@angular/core';
import { VexLayoutService } from '@vex/services/vex-layout.service';
import { NavigationItem } from './navigation-item.interface';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { PermissionService } from 'src/app/services/other/permission.service';
import { IndexedDBService } from 'src/app/services/other/indexeddb.service';

@Injectable({
  providedIn: 'root'
})
export class NavigationLoaderService {
  private readonly _items: BehaviorSubject<NavigationItem[]> =
    new BehaviorSubject<NavigationItem[]>([]);

  get items$(): Observable<NavigationItem[]> {
    return this._items.asObservable();
  }

  protected translationKeys = [
    'SECCION_GESTIONES',
    'GESTION_PERSONAS',
    'ALUMNOS',
    'TUTORES',
    'PROFESORES',
    'SOCIOS',
    'ASEGURADOS',
    'GESTION_CURSOS',
    'ASISTENCIA',
    'ALUMNADO',
    'CALIFICACIONES',
    'EVALUACIONES',
    'CAMBIOS',
    'MATRICULA',
    'GESTION_CUOTAS',
    'SECCION_HISTORICOS',
    'ALUMNOS',
    'BALANCE_CURSO',
    'INGRESOS_GASTOS',
    'DEUDAS',
    'ARCHIVADO',
    'ELEMENTOS_ARCHIVADOS',
    'SECCION_CONFIGURACION',
    'CENTRO',
    'EDUCACION',
    'CURSOS',
    'EVALUACIONES',
    'CONTABILIDAD',
    'PREVISIONES',
    'PUSH_NOTIF',
    'NUEVA_DIFUSION',
    'SECCION_INFORMES',
    'CONCEPTOS',
    'ORIGENES',
    'CLASES',
    'MATERIAS',
    'TEMAS',
    'SALAS',
    'FRANJAS',
    'HORARIOS',
    'CUOTAS',
    'ESTANDAR',
    'PERSONALIZADAS',
    'VENCIMIENTOS',
    'INGRESOS_GASTOS',
    'CONFIGURACION',
    'IMPORTE',
    'INICIO',
    'INICIO_FECHA',
    'NIVELES',
    'SISTEMA',
    'PREMATRICULA_TITULO',
    'SECCION_PANELES',
    'NOTIFICACIONES'
  ];

  constructor(
    private readonly layoutService: VexLayoutService,
    public translate: TranslateService,
    private _indexedDBService: IndexedDBService,
    private permissionService: PermissionService
  ) {
    this.translate.onLangChange.subscribe(() => {
      this.loadNavigation();
    });

    this.loadNavigation();
  }

  private loadNavigation() {
    // Obtener todas las traducciones de una vez
    this.translate
      .get(this.translationKeys)
      .subscribe((translations: { [key: string]: string }) => {
        // Combinar permisos para los diferentes módulos
        combineLatest([
          this.permissionService.hasPermission('e', 'r'), // Permisos para educación
          this.permissionService.hasPermission('s', 'r'), // Permisos para socios
          this.permissionService.hasPermission('a', 'r'), // Permisos para asegurados
          this.permissionService.hasPermission('i', 'r'), // Permisos para ingresos y gastos
          this._indexedDBService.getUsrIsAdmin(), // Permiso para administrador
          this._indexedDBService.getUsrIsTeacher() // Es profesor
        ]).subscribe(
          ([
            canViewEducacion,
            canViewSocios,
            canViewAsegurados,
            canViewIngresos,
            isAdmin,
            isTeacher
          ]) => {
            const items: NavigationItem[] = [
              {
                type: 'subheading' as const,
                label: translations['SECCION_GESTIONES'],
                children: [
                  ...(canViewEducacion || canViewSocios || canViewAsegurados
                    ? [
                        {
                          type: 'dropdown' as const,
                          label: translations['GESTION_PERSONAS'],
                          icon: 'mat:groups',
                          children: [
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ALUMNOS'],
                                    route: '/layoutapp/alumnos/gestionalumnos',
                                    icon: 'mat:school'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['TUTORES'],
                                    route: '/layoutapp/tutores/gestiontutores',
                                    icon: 'mat:supervisor_account'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['PROFESORES'],
                                    route:
                                      '/layoutapp/profesores/gestionprofesores',
                                    icon: 'mat:record_voice_over'
                                  }
                                ]
                              : []),
                            ...(canViewSocios
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['SOCIOS'],
                                    route: '/layoutapp/socios/gestionsocios',
                                    icon: 'mat:contact_mail'
                                  }
                                ]
                              : []),
                            ...(canViewAsegurados
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ASEGURADOS'],
                                    route:
                                      '/layoutapp/asegurados/gestionasegurados',
                                    icon: 'mat:admin_panel_settings'
                                  }
                                ]
                              : [])
                          ]
                        }
                      ]
                    : []),

                  ...(canViewEducacion || isTeacher
                    ? [
                        {
                          type: 'dropdown' as const,
                          label: translations['GESTION_CURSOS'],
                          icon: 'mat:insights',
                          children: [
                            ...(canViewEducacion || isTeacher
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ASISTENCIA'],
                                    route:
                                      '/layoutapp/educacion/reportarasistencia',
                                    icon: 'mat:star'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ALUMNADO'],
                                    route: '/layoutapp/educacion/alumnado',
                                    icon: 'mat:star'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion || isTeacher
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['CALIFICACIONES'],
                                    route: 'educacion/altacalificaciones',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion || isTeacher
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['EVALUACIONES'],
                                    route: 'alumnos/valoracioneval',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['CAMBIOS'],
                                    route: 'educacion/cambioclasealumno',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['PREMATRICULA_TITULO'],
                                    route: 'alumnos/gestionprematricula',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : []),
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['MATRICULA'],
                                    route: 'alumnos/gestionmatricula',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : [])
                          ]
                        }
                      ]
                    : []),

                  ...(canViewEducacion || canViewSocios || canViewAsegurados
                    ? [
                        {
                          type: 'dropdown' as const,
                          label: translations['GESTION_CUOTAS'],
                          icon: 'mat:insights',
                          children: [
                            ...(canViewEducacion
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ALUMNADO'],
                                    route: '/layoutapp/pagos/alumnos',
                                    icon: 'mat:star'
                                  }
                                ]
                              : []),
                            ...(canViewSocios
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['SOCIOS'],
                                    route: '/layoutapp/pagos/socios',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : []),
                            ...(canViewAsegurados
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['ASEGURADOS'],
                                    route: '/layoutapp/pagos/asegurados',
                                    icon: 'mat:settings'
                                  }
                                ]
                              : [])
                          ]
                        }
                      ]
                    : []),

                  ...(canViewIngresos
                    ? [
                        {
                          type: 'dropdown' as const,
                          label: translations['CONTABILIDAD'],
                          icon: 'mat:insights',
                          children: [
                            ...(canViewIngresos
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['INGRESOS_GASTOS'],
                                    route:
                                      '/layoutapp/contabilidad/altaingresosgastos',
                                    icon: 'mat:star'
                                  }
                                ]
                              : []),
                            ...(canViewIngresos
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['PREVISIONES'],
                                    route:
                                      '/layoutapp/contabilidad/altaprevision',
                                    icon: 'mat:star'
                                  }
                                ]
                              : [])
                          ]
                        }
                      ]
                    : []),

                  ...(canViewEducacion || canViewSocios || canViewAsegurados
                    ? [
                        {
                          type: 'dropdown' as const,
                          label: translations['PUSH_NOTIF'],
                          icon: 'mat:insights',
                          children: [
                            ...(canViewEducacion ||
                            canViewSocios ||
                            canViewAsegurados
                              ? [
                                  {
                                    type: 'link' as const,
                                    label: translations['NUEVA_DIFUSION'],
                                    route:
                                      '/layoutapp/notificaciones/enviarnotificacion',
                                    icon: 'mat:star'
                                  }
                                ]
                              : [])
                          ]
                        }
                      ]
                    : [])
                ]
              },

              ...(canViewEducacion || canViewSocios || canViewAsegurados
                ? [
                    {
                      type: 'subheading' as const,
                      label: translations['SECCION_INFORMES'],
                      children: [
                        ...(canViewEducacion
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['EDUCACION'],
                                route: '/layoutapp/educacion/informes/alumnos',
                                icon: 'mat:insights'
                              }
                            ]
                          : []),
                        ...(canViewSocios
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['SOCIOS'],
                                route: '/layoutapp/socios/informessocios',
                                icon: 'mat:insights'
                              }
                            ]
                          : []),
                        ...(canViewAsegurados
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['ASEGURADOS'],
                                route:
                                  '/layoutapp/asegurados/informesasegurados',
                                icon: 'mat:star'
                              }
                            ]
                          : []),
                        ...(canViewIngresos
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['CONTABILIDAD'],
                                route: '/otro1',
                                icon: 'mat:star'
                              }
                            ]
                          : [])
                      ]
                    }
                  ]
                : []),

              ...(canViewEducacion || canViewSocios || canViewAsegurados
                ? [
                    {
                      type: 'subheading' as const,
                      label: translations['SECCION_PANELES'],
                      children: [
                        ...(canViewEducacion
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['EDUCACION'],
                                route:
                                  '/layoutapp/dashboards/dashboardeducacion',
                                icon: 'mat:insights'
                              }
                            ]
                          : []),
                        ...(canViewSocios
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['SOCIOS'],
                                route: '/layoutapp/dashboards/dashboardsocios',
                                icon: 'mat:groups'
                              }
                            ]
                          : []),
                        ...(canViewAsegurados
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['ASEGURADOS'],
                                route:
                                  '/layoutapp/dashboards/dashboardasegurados',
                                icon: 'mat:verified_user'
                              }
                            ]
                          : []),
                        ...(canViewIngresos
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['CONTABILIDAD'],
                                route:
                                  '/layoutapp/dashboards/dashboardcontabilidad',
                                icon: 'mat:account_balance'
                              }
                            ]
                          : []),
                        ...(canViewEducacion ||
                        canViewSocios ||
                        canViewAsegurados
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['NOTIFICACIONES'],
                                route:
                                  '/layoutapp/dashboards/dashboardnotificaciones',
                                icon: 'mat:notifications'
                              }
                            ]
                          : [])
                      ]
                    }
                  ]
                : []),

              // SECCION_HISTORICOS
              ...(canViewEducacion || canViewIngresos || isTeacher
                ? [
                    {
                      type: 'subheading' as const,
                      label: translations['SECCION_HISTORICOS'],
                      children: [
                        ...(canViewEducacion || isTeacher
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['EDUCACION'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'link' as const,
                                    label: translations['ASISTENCIA'],
                                    route:
                                      '/layoutapp/historicos/histoasistencia',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['BALANCE_CURSO'],
                                    route: '/layoutapp/historicos/balancecurso',
                                    icon: 'mat:insights'
                                  }
                                ]
                              }
                            ]
                          : []),
                        ...(canViewIngresos
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['CONTABILIDAD'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'link' as const,
                                    label: translations['INGRESOS_GASTOS'],
                                    route:
                                      '/layoutapp/contabilidad/histoingresosygastos',
                                    icon: 'mat:star'
                                  }
                                ]
                              }
                            ]
                          : []),
                        ...(canViewEducacion ||
                        canViewSocios ||
                        canViewAsegurados ||
                        canViewIngresos
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['ARCHIVADO'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'link' as const,
                                    label: translations['ELEMENTOS_ARCHIVADOS'],
                                    route:
                                      '/layoutapp/historicos/elementosarchivados',
                                    icon: 'mat:star'
                                  }
                                ]
                              }
                            ]
                          : [])
                      ]
                    }
                  ]
                : []),

              // SECCION_CONFIGURACION
              ...(isAdmin || canViewEducacion
                ? [
                    {
                      type: 'subheading' as const,
                      label: translations['SECCION_CONFIGURACION'],
                      children: [
                        // EDUCACION
                        ...(canViewEducacion
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['EDUCACION'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'link' as const,
                                    label: translations['CURSOS'],
                                    route:
                                      '/layoutapp/educacion/confcursomatricula',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['EVALUACIONES'],
                                    route:
                                      '/layoutapp/educacion/confevaluacion',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['NIVELES'],
                                    route: '/layoutapp/educacion/confniveles',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['CLASES'],
                                    route: '/layoutapp/educacion/confclases',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['MATERIAS'],
                                    route: '/layoutapp/educacion/confmaterias',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['TEMAS'],
                                    route: '/layoutapp/educacion/conftemas',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['SALAS'],
                                    route: '/layoutapp/educacion/confsalas',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['FRANJAS'],
                                    route: '/layoutapp/educacion/conffranjas',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['HORARIOS'],
                                    route: '/layoutapp/educacion/confhorarios',
                                    icon: 'mat:insights'
                                  },
                                  {
                                    type: 'dropdown' as const,
                                    label: translations['CUOTAS'],
                                    icon: 'mat:insights',
                                    children: [
                                      {
                                        type: 'link' as const,
                                        label: translations['ESTANDAR'],
                                        route:
                                          '/layoutapp/configuracion/confcuotaalumno',
                                        icon: 'mat:insights'
                                      },
                                      {
                                        type: 'link' as const,
                                        label: translations['PERSONALIZADAS'],
                                        route:
                                          '/layoutapp/configuracion/confcuotapersonalalumno',
                                        icon: 'mat:insights'
                                      }
                                    ]
                                  },
                                  {
                                    type: 'dropdown' as const,
                                    label: translations['VENCIMIENTOS'],
                                    icon: 'mat:insights',
                                    children: [
                                      {
                                        type: 'link' as const,
                                        label: translations['ESTANDAR'],
                                        route:
                                          '/layoutapp/configuracion/vencimientosalumno',
                                        icon: 'mat:insights'
                                      }
                                    ]
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['PREMATRICULA_TITULO'],
                                    route:
                                      '/layoutapp/educacion/confsistemaeducacion',
                                    icon: 'mat:insights'
                                  }
                                ]
                              }
                            ]
                          : []),

                        // SOCIOS
                        ...(canViewSocios
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['SOCIOS'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'dropdown' as const,
                                    label: translations['CUOTAS'],
                                    icon: 'mat:insights',
                                    children: [
                                      {
                                        type: 'link' as const,
                                        label: translations['ESTANDAR'],
                                        route:
                                          '/layoutapp/configuracion/confcuotasocio',
                                        icon: 'mat:insights'
                                      },
                                      {
                                        type: 'link' as const,
                                        label: translations['PERSONALIZADAS'],
                                        route:
                                          '/layoutapp/configuracion/confcuotapersonalsocio',
                                        icon: 'mat:insights'
                                      }
                                    ]
                                  }
                                ]
                              }
                            ]
                          : []),

                        // ASEGURADOS
                        ...(canViewAsegurados
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['ASEGURADOS'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'dropdown' as const,
                                    label: translations['CUOTAS'],
                                    icon: 'mat:insights',
                                    children: [
                                      {
                                        type: 'link' as const,
                                        label: translations['ESTANDAR'],
                                        route:
                                          '/layoutapp/configuracion/confcuotaasegurado',
                                        icon: 'mat:insights'
                                      },
                                      {
                                        type: 'link' as const,
                                        label: translations['PERSONALIZADAS'],
                                        route:
                                          '/layoutapp/configuracion/confcuotapersonalasegurado',
                                        icon: 'mat:insights'
                                      }
                                    ]
                                  },
                                  {
                                    type: 'link' as const,
                                    label: translations['ORIGENES'],
                                    route:
                                      '/layoutapp/configuracion/conforigenseguro',
                                    icon: 'mat:insights'
                                  }
                                ]
                              }
                            ]
                          : []),

                        // CONTABILIDAD
                        ...(canViewIngresos
                          ? [
                              {
                                type: 'dropdown' as const,
                                label: translations['CONTABILIDAD'],
                                icon: 'mat:insights',
                                children: [
                                  {
                                    type: 'link' as const,
                                    label: translations['CONCEPTOS'],
                                    route:
                                      '/layoutapp/contabilidad/conftipoconceptogasto',
                                    icon: 'mat:insights'
                                  }
                                ]
                              }
                            ]
                          : []),

                        ...(isAdmin
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['SISTEMA'],
                                route: '/layoutapp/configuracion/confsistema',
                                icon: 'mat:insights'
                              }
                            ]
                          : []),

                        // CENTRO solo para admin
                        ...(isAdmin
                          ? [
                              {
                                type: 'link' as const,
                                label: translations['CENTRO'],
                                route: '/layoutapp/centro/confcentro',
                                icon: 'mat:insights'
                              }
                            ]
                          : [])
                      ]
                    }
                  ]
                : [])
            ];

            this._items.next(items);
          }
        );
      });
  }
}
