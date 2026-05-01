import { Persona } from './persona';

export class User extends Persona{

    constructor(
      public id_usr:             string,
      public dni:                string,
      public nombre:             string,
      public apellido1:          string,
      public apellido2:          string,
      public fecha_nacimiento:   string,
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
      public new_pass:           string,
      public new_pass_repeat:    string,
      public id_tipopersona:     string,
      public imageTarget,
      public fileTarget,
      public nombre_completo:   string,
      public privilegios:       string,
      public er:                boolean,
      public ew:                boolean,
      public eu:                boolean,
      public ed:                boolean,
      public sr:                boolean,
      public sw:                boolean,
      public su:                boolean,
      public sd:                boolean,
      public ar:                boolean,
      public aw:                boolean,
      public au:                boolean,
      public ad:                boolean,
      public ir:                boolean,
      public iw:                boolean,
      public iu:                boolean,
      public id:                boolean,
      public is_admin:          number,
      public id_usr_trans:            string,
      public push_notif:             string=null,
      public push_notifBool:         boolean=null, 
      public is_adminBool:          boolean,
    ){ 
        super(id_usr,dni,nombre,apellido1,apellido2,fecha_nacimiento,
            direccion,pueblo,cod_post,provincia,tel,tel2,email,
            foto,sexo,activo,activoBool,fecha_alta,observaciones,fecha_baja,adjunto,pass,id_tipopersona,null
            ,imageTarget,fileTarget,id_usr_trans);
    }
  }
  
  