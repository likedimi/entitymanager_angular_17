export class CuotaPersonalizada{

    constructor(
      public id_cuota_personalizada:    number,
      public id_tipopersona:            number,
      public id_persona:                number,
      public foto:                      string,
      public dni:                       string,
      public num_persona:               string,
      public nombre:                    string,
      public activo:                    string,
      public activoBool:                string,
      public id_curso_matricula:        string,
      public curso:                     string,
      public tarifa:                    string,
      public observaciones:             string,
      public anyo:                      string,
      public id_usr_trans:            number
    ){ 

    }
  }