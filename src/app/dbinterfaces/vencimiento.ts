export class Vencimiento{

    constructor(
      public id_vencimiento:        number,
      public id_curso_matricula:    string,
      public codigo_curso:          string,
      public anyo:                  number,
      public id_tipopersona:        number,
      public num_hijos:             number,
      public qtt_vencimiento:       number,
      public fecha_fin:             string,
      public margen:                number,
      public id_usr_trans:          number,
      public qtt_vencimiento_socio: number=0
    ){ 

    }
  }
  