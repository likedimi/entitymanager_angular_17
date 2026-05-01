export class RenovacionAsegurado{

    constructor(
      public id_renovacion_asegurado:   number,
      public id_asegurado:              number,
      public fecha_renovacion:          string,
      public fecha_exped:               string,
      public fecha_expire:              string,
      public prox_renov:                number,
      public prox_renov_percent:        number,
      public activo:                    number,
      public activoBool:                boolean,
      public nombre:                    string,
      public num_asegurado:             string,
      public foto:                      string,
      public dni:                       string,
      public id_parent:                 string,
      public parent:                    string,
      public permitir_renovar:          string,
      public id_usr_trans:              number,
      public fecha_nacimiento:          string = '',
      public tel:                       string = '',
      public email:                     string = '',
      public direccion:                 string = '',
      public pueblo:                    string = '',
      public provincia:                 string = '',
      public cod_post:                  string = '',
      public nombre_simple:             string = '',
      public apellido1:                 string = '',
      public apellido2:                 string = '',
      public tel2:                      string = '',
      public sexo:                      string = '',
      public fecha_nacimiento_literal:  string = '',
      public tipo_asegurado:            number = 0,
      public tipo_asegurado_str:        string = '',
      public valid_email:               number = 0,
      public lang:                      string = ""
    ){ 

    }
  }
  