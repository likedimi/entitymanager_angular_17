export class AbonoProfesor{

    constructor(
        public id_abono_profesor:       number,
        public id_curso_matricula:      number,
        public id_profesor:             number,
        public mes_abono:               number,
        public mes_abono_string:        string,
        public fecha_abono:             string,
        public qtt_abono:               number,
        public activo:                  number,
        public activoBool:              boolean,
        public id_usr_trans:            number
    ){ 

    }
  }