export class Evaluacion{

    constructor(
      public id_evaluacion:         number,
      public codigo:                string,
      public fecha_ini:             string,
      public fecha_fin:             string,
      public activo:                number,
      public activoBool:            boolean,
      public id_usr_trans:          number,
      public id_curso_matricula:    number = 0,
      public codigo_curso:          string= '',
      public peso:                  number = 0,
      public actitud:               number = 0
    ){ 

    }
  }
  