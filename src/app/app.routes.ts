import { LayoutComponent } from './layouts/layout/layout.component';
import { VexRoutes } from '@vex/interfaces/vex-route.interface';
import { permissionGuard } from './guards/navigation.guard';

export const appRoutes: VexRoutes = [
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  {
    path: 'auth/login',
    loadComponent: () =>
      import('../app/layouts/components/login/login.component').then(
        (m) => m.LoginComponent
      )
  },
  {
    path: 'auth/forgotpass',
    loadComponent: () =>
      import('../app/layouts/components/forgotpass/forgotpass.component').then(
        (m) => m.ForgotpassComponent
      )
  },
  {
    path: 'auth/lockscreen',
    canActivate: [permissionGuard],
    loadComponent: () =>
      import('../app/layouts/components/lockscreen/lockscreen.component').then(
        (m) => m.LockscreenComponent
      ),
    data: { componentName: 'lockscreen' }
  },
  {
    path: 'prematricula',
    loadComponent: () =>
      import(
        '../app/layouts/components/prematricula/prematricula.component'
      ).then((m) => m.PrematriculaComponent)
  },
  {
    path: 'layoutapp',
    component: LayoutComponent,
    children: [
      {
        path: 'dashboards/dashboardprincipal',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/dashboardprincipal/dashboardprincipal.component'
          ).then((m) => m.DashboardprincipalComponent),
        data: { componentName: 'dashboardprincipal', module: 'e', action: 'r' }
      },
      {
        path: 'alumnos/gestionalumnos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionalumno/gestionalumno.component'
          ).then((m) => m.GestionalumnoComponent),
        data: { componentName: 'gestionalumnos', module: 'e', action: 'r' }
      },
      {
        path: 'alumnos/gestionprematricula',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionprematricula/gestionprematricula.component'
          ).then((m) => m.GestionprematriculaComponent),
        data: { componentName: 'gestionprematricula', module: 'e', action: 'r' }
      },
      {
        path: 'alumnos/gestionmatricula',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionmatricula/gestionmatricula.component'
          ).then((m) => m.GestionmatriculaComponent),
        data: { componentName: 'gestionmatricula', module: 'e', action: 'r' }
      },
      {
        path: 'alumnos/valoracioneval',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/valoracioneval/valoracioneval.component'
          ).then((m) => m.ValoracionevalComponent),
        data: { componentName: 'valoracioneval', module: 'e', action: 'r' }
      },
      {
        path: 'historicos/balancecurso',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/balancecurso/balancecurso.component'
          ).then((m) => m.BalancecursoComponent),
        data: { componentName: 'balancecurso', module: 'e', action: 'r' }
      },
      {
        path: 'tutores/gestiontutores',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestiontutor/gestiontutor.component'
          ).then((m) => m.GestiontutorComponent),
        data: { componentName: 'gestiontutores', module: 'e', action: 'r' }
      },
      {
        path: 'profesores/gestionprofesores',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionprofesor/gestionprofesor.component'
          ).then((m) => m.GestionprofesorComponent),
        data: { componentName: 'gestionprofesores', module: 'e', action: 'r' }
      },
      {
        path: 'socios/gestionsocios',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionsocio/gestionsocio.component'
          ).then((m) => m.GestionsocioComponent),
        data: { componentName: 'gestionsocios', module: 's', action: 'r' }
      },
      {
        path: 'asegurados/gestionasegurados',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/gestionasegurado/gestionasegurado.component'
          ).then((m) => m.GestionaseguradoComponent),
        data: { componentName: 'gestionasegurados', module: 'a', action: 'r' }
      },
      {
        path: 'personas/roles/:id_persona',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import('../app/layouts/components/rol/rol.component').then(
            (m) => m.RolComponent
          ),
        data: { componentName: 'rol', module: 'e', action: 'r' }
      },
      {
        path: 'profesores/abonosprofesor/:id_profesor',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/abonosprofesor/abonosprofesor.component'
          ).then((m) => m.AbonosprofesorComponent),
        data: { componentName: 'perfilusuarioadmin', module: 'e', action: 'r' }
      },
      {
        path: 'usuarios/perfilusuario',
        loadComponent: () =>
          import(
            '../app/layouts/components/perfilusuario/perfilusuario.component'
          ).then((m) => m.PerfilusuarioComponent),
        data: { componentName: 'perfilusuario' }
      },
      {
        path: 'usuarios/perfilusuarioadmin',
        loadComponent: () =>
          import(
            '../app/layouts/components/perfilusuarioadmin/perfilusuarioadmin.component'
          ).then((m) => m.PerfilusuarioadminComponent),
        data: { componentName: 'perfilusuarioadmin' }
      },
      {
        path: 'centro/confcentro',
        loadComponent: () =>
          import(
            '../app/layouts/components/confcentro/confcentro.component'
          ).then((m) => m.ConfcentroComponent),
        data: { componentName: 'confcentro' }
      },
      {
        path: 'educacion/confcursomatricula',
        loadComponent: () =>
          import(
            '../app/layouts/components/confcursomatricula/confcursomatricula.component'
          ).then((m) => m.ConfCursoMatriculaComponent),
        data: { componentName: 'confcursomatricula', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confevaluacion',
        loadComponent: () =>
          import(
            '../app/layouts/components/confevaluaciones/confevaluaciones.component'
          ).then((m) => m.ConfevaluacionesComponent),
        data: { componentName: 'confevaluacion', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confniveles',
        loadComponent: () =>
          import(
            '../app/layouts/components/confniveles/confniveles.component'
          ).then((m) => m.ConfnivelesComponent),
        data: { componentName: 'confniveles', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confsalas',
        loadComponent: () =>
          import(
            '../app/layouts/components/confsalas/confsalas.component'
          ).then((m) => m.ConfsalasComponent),
        data: { componentName: 'confsalas', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/conffranjas',
        loadComponent: () =>
          import(
            '../app/layouts/components/conffranjas/conffranjas.component'
          ).then((m) => m.ConffranjasComponent),
        data: { componentName: 'conffranjas', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/conftemas',
        loadComponent: () =>
          import(
            '../app/layouts/components/conftemas/conftemas.component'
          ).then((m) => m.ConftemasComponent),
        data: { componentName: 'conftemas', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confclases',
        loadComponent: () =>
          import(
            '../app/layouts/components/confclases/confclases.component'
          ).then((m) => m.ConfclasesComponent),
        data: { componentName: 'confclases', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confmaterias',
        loadComponent: () =>
          import(
            '../app/layouts/components/confmaterias/confmaterias.component'
          ).then((m) => m.ConfmateriasComponent),
        data: { componentName: 'confmaterias', module: 'e', action: 'r' }
      },
      {
        path: 'accessguard/unauthorized',
        loadComponent: () =>
          import(
            '../app/layouts/components/unauthorized/unauthorized.component'
          ).then((m) => m.UnauthorizedComponent),
        data: { componentName: 'unauthorized' }
      },
      {
        path: 'educacion/reportarasistencia',
        loadComponent: () =>
          import(
            '../app/layouts/components/reportarasistencia/reportarasistencia.component'
          ).then((m) => m.ReportarasistenciaComponent),
        data: { componentName: 'reportarasistencia', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/alumnado',
        loadComponent: () =>
          import('../app/layouts/components/alumnado/alumnado.component').then(
            (m) => m.AlumnadoComponent
          ),
        data: { componentName: 'alumnado', module: 'e', action: 'r' }
      },
      {
        path: 'dashboards/dashboardeducacion',
        loadComponent: () =>
          import(
            './layouts/components/dashboardeducacion/dashboardeducacion.component'
          ).then((m) => m.DashboardeducacionComponent),
        data: { componentName: 'dashboardeducacion', module: 'e', action: 'r' }
      },
      {
        path: 'dashboards/dashboardcontabilidad',
        loadComponent: () =>
          import(
            './layouts/components/dashboardcontabilidad/dashboardcontabilidad.component'
          ).then((m) => m.DashboardcontabilidadComponent),
        data: {
          componentName: 'dashboardcontabilidad',
          module: 'i',
          action: 'r'
        }
      },
      {
        path: 'dashboards/dashboardsocios',
        loadComponent: () =>
          import(
            './layouts/components/dashboardsocios/dashboardsocios.component'
          ).then((m) => m.DashboardsociosComponent),
        data: {
          componentName: 'dashboardsocios',
          module: 's',
          action: 'r'
        }
      },
      {
        path: 'dashboards/dashboardasegurados',
        loadComponent: () =>
          import(
            './layouts/components/dashboardasegurados/dashboardasegurados.component'
          ).then((m) => m.DashboardaseguradosComponent),
        data: {
          componentName: 'dashboardasegurados',
          module: 'i',
          action: 'r'
        }
      },
      {
        path: 'educacion/informes/alumnos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/informes-alumnos/informes-alumnos.component'
          ).then((m) => m.InformesAlumnosComponent),
        data: { componentName: 'informesalumnos', module: 'e', action: 'r' }
      },
      {
        path: 'socios/informessocios',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/informes-socios/informes-socios.component'
          ).then((m) => m.InformesSociosComponent),
        data: { componentName: 'informessocios', module: 's', action: 'r' }
      },
      {
        path: 'asegurados/informesasegurados',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/informes-asegurados/informes-asegurados.component'
          ).then((m) => m.InformesAseguradosComponent),
        data: { componentName: 'informesasegurados', module: 'i', action: 'r' }
      },
      {
        path: 'educacion/altacalificaciones',
        loadComponent: () =>
          import(
            '../app/layouts/components/altacalificaciones/altacalificaciones.component'
          ).then((m) => m.AltacalificacionesComponent),
        data: { componentName: 'altacalificaciones', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/cambioclasealumno',
        loadComponent: () =>
          import(
            '../app/layouts/components/cambioclasealumno/cambioclasealumno.component'
          ).then((m) => m.CambioclasealumnoComponent),
        data: { componentName: 'cambioclasealumno', module: 'e', action: 'r' }
      },
      {
        path: 'historicos/histoasistencia',
        loadComponent: () =>
          import(
            '../app/layouts/components/histoasistencia/histoasistencia.component'
          ).then((m) => m.HistoasistenciaComponent),
        data: { componentName: 'histoasistencia', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confhorarios',
        loadComponent: () =>
          import(
            '../app/layouts/components/confhorarios/confhorarios.component'
          ).then((m) => m.ConfhorariosComponent),
        data: { componentName: 'confhorarios', module: 'e', action: 'r' }
      },
      {
        path: 'educacion/confsistemaeducacion',
        loadComponent: () =>
          import(
            '../app/layouts/components/confsistemaeducacion/confsistemaeducacion.component'
          ).then((m) => m.ConfsistemaeducacionComponent),
        data: {
          componentName: 'confsistemaeducacion',
          module: 'e',
          action: 'r'
        }
      },
      {
        path: 'pagos/alumnos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/pagocuotaalumnos/pagocuotaalumnos.component'
          ).then((m) => m.PagoCuotaAlumnosComponent),
        data: { componentName: 'pagocuotaalumnos', module: 'e', action: 'r' }
      },
      {
        path: 'pagos/socios',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/pagocuotassocio/pagocuotassocio.component'
          ).then((m) => m.PagocuotassocioComponent),
        data: { componentName: 'pagocutasocios', module: 's', action: 'r' }
      },
      {
        path: 'pagos/asegurados',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/renovarasegurado/renovarasegurado.component'
          ).then((m) => m.RenovarAseguradoComponent),
        data: { componentName: 'renovarasegurado', module: 'a', action: 'r' }
      },
      {
        path: 'contabilidad/altaingresosgastos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/altaingresosygastos/altaingresosygastos.component'
          ).then((m) => m.AltaIngresoGastoComponent),
        data: { componentName: 'altaingresosygastos', module: 'i', action: 'r' }
      },
      {
        path: 'contabilidad/altaprevision',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/altaprevision/altaprevision.component'
          ).then((m) => m.AltaPrevisionComponent),
        data: { componentName: 'altaprevision', module: 'i', action: 'r' }
      },
      {
        path: 'notificaciones/enviarnotificacion',
        loadComponent: () =>
          import(
            './layouts/components/notificaciones/notificaciones.component'
          ).then((m) => m.EnviarComunicadoComponent),
        data: {
          componentName: 'enviarnotificacion'
        }
      },
      {
        path: 'dashboards/dashboardnotificaciones',
        loadComponent: () =>
          import(
            './layouts/components/dashboardnotificaciones/dashboardnotificaciones.component'
          ).then((m) => m.DashboardnotificacionesComponent),
        data: {
          componentName: 'dashboardnotificaciones'
        }
      },
      {
        path: 'contabilidad/conftipoconceptogasto',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/conftipoconceptogasto/conftipoconceptogasto.component'
          ).then((m) => m.ConftipoconceptogastoComponent),
        data: {
          componentName: 'conftipoconceptogasto',
          module: 'i',
          action: 'r'
        }
      },
      {
        path: 'contabilidad/histoingresosygastos',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/histoingresosygastos/histoingresosygastos.component'
          ).then((m) => m.HistoIngresosYGastosComponent),
        data: {
          componentName: 'histoingresosygastos',
          module: 'i',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotasocio',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotasocio/confcuotasocio.component'
          ).then((m) => m.ConfCuotaSocioComponent),
        data: {
          componentName: 'confcuotasociocomponent',
          module: 's',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotaalumno',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotaalumno/confcuotaalumno.component'
          ).then((m) => m.ConfCuotaAlumnoComponent),
        data: {
          componentName: 'confcuotaalumno',
          module: 'e',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotaasegurado',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotaasegurado/confcuotaasegurado.component'
          ).then((m) => m.ConfCuotaAseguradoComponent),
        data: {
          componentName: 'confcuotaasegurado',
          module: 'a',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotapersonalalumno',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotapersonalalumno/confcuotapersonalalumno.component'
          ).then((m) => m.ConfCuotaPersonalAlumnoComponent),
        data: {
          componentName: 'confcuotapersonalalumno',
          module: 'e',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotapersonalsocio',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotapersonalsocio/confcuotapersonalsocio.component'
          ).then((m) => m.ConfCuotaPersonalSocioComponent),
        data: {
          componentName: 'confcuotapersonalsocio',
          module: 's',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confcuotapersonalasegurado',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confcuotapersonalasegurado/confcuotapersonalasegurado.component'
          ).then((m) => m.ConfCuotaPersonalAseguradoComponent),
        data: {
          componentName: 'confcuotapersonalasegurado',
          module: 'a',
          action: 'r'
        }
      },
      {
        path: 'configuracion/vencimientosalumno',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/vencimientosalumno/vencimientosalumno.component'
          ).then((m) => m.VencimientosAlumnoComponent),
        data: {
          componentName: 'confcuotapersonalasegurado',
          module: 'e',
          action: 'r'
        }
      },
      {
        path: 'configuracion/conforigenseguro',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/conforigenseguro/conforigenseguro.component'
          ).then((m) => m.ConfOrigenSeguroComponent),
        data: {
          componentName: 'conforigenseguro',
          module: 'a',
          action: 'r'
        }
      },
      {
        path: 'configuracion/confsistema',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/confsistema/confsistema.component'
          ).then((m) => m.ConfsistemaComponent),
        data: {
          componentName: 'confsistema',
          module: 'e',
          action: 'r'
        }
      },
      {
        path: 'historicos/elementosarchivados',
        canActivate: [permissionGuard],
        loadComponent: () =>
          import(
            '../app/layouts/components/elementosarchivados/elementosarchivados.component'
          ).then((m) => m.ElementosArchivadosComponent),
        data: {
          componentName: 'elementosarchivados',
          module: 'e',
          action: 'r'
        }
      }
    ]
  }
];
