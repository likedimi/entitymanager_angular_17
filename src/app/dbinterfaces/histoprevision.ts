export class HistoPrevision {

    constructor(
      public id_histo_prevision:        number=0,
      public nombre:                    string='',
      public id_persona:                number=0,
      public qtt_pagar:                 number=null,
      public id_tipo_concepto_gasto:    number=0,
      public descripcion:               string='',
      public anyo_fin:                  number=null,
      public fecha_insert:              string='',
      public id_usr_trans:              number=0,
      
      //Other
      aux_num1:                         number = 0,
      aux_num2:                         number = 0,
      aux_str1:                         string = '',
      aux_str2:                         string = '',
      nombre_completo:                  string='',
      concepto_completo:                string=''  
    ){
         
    }
  }