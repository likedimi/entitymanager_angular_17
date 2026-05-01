export class AlumnoClase{

    constructor(
      public id_alumno_clase:       number,
      public id_alumno:             number,
      public id_clase:              number,
      public id_curso_matricula:    number,
      public activo:                number,
      public activoBool:            boolean,
      public fecha_alta:            string,

      //Other
      public foto_alumno:           string,
      public nombre_alumno:         string,
      public dni_alumno:            string,
      public num_alumno:            string,
      public fecha_alta_alumno:     string,
      public codigo_curso:          string,
      public codigo_clase:          string,
      public id_usr_trans:          number,
      public forzar_curso:          number = null,
      public forzarCursoBool:       boolean = null
    ){ 

    }
  }
  