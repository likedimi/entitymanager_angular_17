export class Sala{

    constructor(
        public id_sala:         number,
        public codigo:          string,
        public capacidad:       number,
        public metr_cuadrados:  number,
        public activo:          number,
        public activoBool:      boolean,
        public id_usr_trans:            number
    ){ 
        
    }
  }