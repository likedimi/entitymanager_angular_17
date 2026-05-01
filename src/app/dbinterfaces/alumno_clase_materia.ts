export class AlumnoClaseMateria{

    constructor(
      public id_alumno_clase_materia:   number,
      public id_alumno_clase:           number,
      public id_materia:                number,
      public id_profesor:               number,
      public activo:                    number,
      public activoBool:                boolean,
      public fecha_alta:                string,

      //Other
      public codigo_materia:            string,
      public nombre_profesor:           string,
      public id_alumno:                 number,
      public nombre_alumno:             string,
      public id_curso_matricula:        number,
      public codigo_curso:              string,
      public id_clase:                  number,
      public codigo_clase:              string,
      public _id:                       number,  //Only used in duallistbox
      public _name:                     string,  //Only used in duallistbox
      public id_usr_trans:              number
    ){ 

    }
  }
  