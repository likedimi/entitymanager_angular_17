export class Clase{

    constructor(
      public id_clase:      number,
      public codigo:        string,
      public activo:        number,
      public activoBool:    boolean,
      public id_usr_trans:  number,
      public grupo:         string = '',
      public prv_grupo:     string = '',
      public orden_codigo:  number = 1,
      public orden_grupo:   number = 1
    ){ 

    }
  }
  