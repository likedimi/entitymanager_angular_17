export class Tema{
    constructor(
        public id_tema:             number,
        public id_curso_matricula:  number,
        public id_materia:          number,
        public codigo:              string,
        public activo:              number,
        public activoBool:          boolean,
        public codigo_curso:        string,
        public codigo_materia:      string,
        public id_usr_trans:        number,
        public id_evaluacion:       number=0,
        public codigo_eval:         string='',
        public id_clase:            number=0,
        public codigo_clase:        string='',
        public peso:                number=0,
        public conversion:          number=10
      ){ }
}