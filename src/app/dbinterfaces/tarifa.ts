export class Tarifa{

    constructor(
      public id_tarifa:              number,
      public id_tipopersona:         number,
      public num_hijos:              number,
      public qtt_tarifa:             number,
      public anyo:                   number,
      public id_curso_matricula:     number,
      public codigo:                 string,
      public activo:                 number,
      public activoBool:             boolean,
      public estado:                 number = 0,
      public estado_str:             string = '',
      public edad_asegurado:         number = 0,
      public id_usr_trans:           number = -1,
      public beneficio_seguro:       number = 0,
      public edad_ini:               number = 0,
      public edad_fin:               number = 0,
      public entrada:                number = 0,
      public tarifa_individual:      number = 0,
      public tarifa_individualBool:  boolean = false,
      public modelo_seguro:          number = 0,
      public qtt_tarifa_socio:       number = null
    ){ }
  }