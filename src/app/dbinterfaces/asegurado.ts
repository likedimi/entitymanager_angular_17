import { Persona } from './persona';

export class Asegurado extends Persona{

    constructor(
      public id_asegurado:       string,
      public dni:                string,
      public nombre:             string,
      public apellido1:          string,
      public apellido2:          string,
      public fecha_nacimiento:   string | Date = '',
      public direccion:          string,
      public pueblo:             string,
      public cod_post:           string,
      public provincia:          string,
      public tel:                string,
      public tel2:               string,
      public email:              string,
      public foto:               string,
      public sexo:               string,
      public activo:             string,
      public activoBool:         boolean, 
      public fecha_alta:         string,
      public observaciones:      string,
      public fecha_baja:         string,
      public adjunto:            string,
      public pass:               string,
      public id_tipopersona:     string='5',
      public num_asegurado:      string,
      public imageTarget,
      public fileTarget,
      public id_parent:          number,
      public auxnum1:            number,
      public id_renovacion_asegurado: number,
      public id_renovacion_asegurado_familiar: number,
      public id_usr_trans:            string,
      public tipo_cobertura:     number=0,
      public id_origen_seguro:  number=0,
      public codigo_origen_seguro: string='',
      public push_notif:             string=null,
      public push_notifBool:         boolean=null,
      public estado:                  number=null,
      public estado_str:              string='',
      public entidad:                 string=''
    ){ 
        super(id_asegurado,dni,nombre,apellido1,apellido2,fecha_nacimiento,
            direccion,pueblo,cod_post,provincia,tel,tel2,email,
            foto,sexo,activo,activoBool,fecha_alta,observaciones,fecha_baja,adjunto,pass,id_tipopersona
            ,num_asegurado,imageTarget,fileTarget,id_usr_trans);
    }
  }
  
  