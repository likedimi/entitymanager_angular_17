export class TipoConceptoGasto{

    constructor(
      public id_tipo_concepto_gasto:    number,
      public id_tipogasto:              number,
      public concepto:                  string,
      public activo:                    number,
      public activoBool:                boolean,
      public codigo:                    string,
      public id_usr_trans:              number,
      public incluir_en_prevision:      number=0,
      public incluir_en_histogasto:     number=0,
      public incluir_en_previsionBool:  boolean=false,
      public incluir_en_histogastoBool: boolean=false,
    ){ 

    }
  }
  