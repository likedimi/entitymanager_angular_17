export class Materia{

    constructor(
      public id_materia:          number,
      public codigo:              string,
      public descripcion:         string,
      public activo:              number,
      public activoBool:          boolean,
      public id_usr_trans:        number,
      public id_curso_matricula:  number=0,
      public codigo_curso:        string='',
      public id_evaluacion:       number=0,
      public codigo_eval:         string='',
      public id_clase:            number=0,
      public codigo_clase:        string='',
      public peso:                number=0,
      public actitud:             number=0,
      public nota_minima:         number=0
    ){ 

    }
  }
  