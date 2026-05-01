export class HistoGasto {

    constructor(
      public id_histo_gasto:          string,
      public id_tipogasto:            string,
      public tipogasto:               string,
      public id_tipo_concepto_gasto:  number,
      public descripcion:             string,
      public cantidad:                string,
      public activo:                  string,
      public activoBool:              boolean,
      public adjunto:                 string,
      public fecha :                  string,
      public fecha_insercion:         string,
      public fileTarget:              any,
      public tipo_concepto_gasto:     string,
      public fecha_single:            string,
      public id_usr_trans:            number,
      public id_histo_prevision:      number=null
    ){ 
         
    }
  }
  
  