import { Persona } from './persona';

export class Tutor extends Persona{
    constructor(
      public id_tutor:           string = '0',
      public dni:                string = '',
      public nombre:             string = '',
      public apellido1:          string = '',
      public apellido2:          string = '',
      public fecha_nacimiento:   string | Date = '',
      public direccion:          string = '',
      public pueblo:             string = '',
      public cod_post:           string = '',
      public provincia:          string = '',
      public tel:                string = '',
      public tel2:               string = '',
      public email:              string = '',
      public foto:               string = '',
      public sexo:               string = '',
      public activo:             string = '1',
      public activoBool:         boolean = true, 
      public fecha_alta:         string = '',
      public observaciones:      string = '',
      public fecha_baja:         string = '',
      public adjunto:            string = '',
      public pass:               string = '',
      public id_tipopersona:     string = '2',
      public num_tutor:          string = '',
      public imageTarget,
      public fileTarget, 
      public id_usr_trans:            string='',
      public push_notif:             string=null,
      public push_notifBool:         boolean=null, 
    ){ 
        super(id_tutor,dni,nombre,apellido1,apellido2,fecha_nacimiento,
            direccion,pueblo,cod_post,provincia,tel,tel2,email,
            foto,sexo,activo,activoBool,fecha_alta,observaciones,fecha_baja,adjunto,pass,id_tipopersona,num_tutor
            ,imageTarget,fileTarget,id_usr_trans);
    }
  }
  
  