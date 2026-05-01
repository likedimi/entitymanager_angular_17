import { Persona } from './persona';
import { Tutor } from './tutor';

export class Alumno extends Persona{

    constructor(
      public id_alumno:          string=null,
      public tutor:              Tutor=null,
      public dni:                string=null,
      public nombre:             string=null,
      public apellido1:          string=null,
      public apellido2:          string=null,
      public fecha_nacimiento:   string | Date ='',
      public direccion:          string=null,
      public pueblo:             string=null,
      public cod_post:           string=null,
      public provincia:          string=null,
      public tel:                string=null,
      public tel2:               string=null,
      public email:              string=null,
      public foto:               string=null,
      public sexo:               string=null,
      public activo:             string=null,
      public activoBool:         boolean=null, 
      public fecha_alta:         string=null,
      public observaciones:      string=null,
      public fecha_baja:         string=null,
      public adjunto:            string=null,
      public pass:               string=null,
      public id_tipopersona:     string='1',
      public num_alumno:         string=null,
      public imageTarget:        any   =null,
      public fileTarget:         any   =null,
      public id_usr:             number=null,
      public nombre_completo:    string=null,
      public id_usr_trans:       string=null,
      public push_notif:             string=null,
      public push_notifBool:         boolean=null, 
    ){ 
        super('0',dni,nombre,apellido1,apellido2,fecha_nacimiento,
            direccion,pueblo,cod_post,provincia,tel,tel2,email,
            foto,sexo,activo,activoBool,fecha_alta,observaciones,fecha_baja,adjunto,pass,id_tipopersona,num_alumno
            ,imageTarget,fileTarget,id_usr_trans);

        this.tutor = new Tutor('0',dni,nombre,apellido1,apellido2,fecha_nacimiento,
          direccion,pueblo,cod_post,provincia,tel,tel2,email,
          foto,sexo,activo,activoBool,fecha_alta,observaciones,fecha_baja,adjunto,pass,'2','0','','',id_usr_trans);    
    }
  }
  
  