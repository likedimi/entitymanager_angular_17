export class HistoNotas{

    constructor(
      public id_histo_notas:        number,
      public id_curso_matricula:    number,
      public id_evaluacion:         number,
      public id_materia:            number,
      public id_tema:               number,
      public id_alumno:             number,
      public descripcion:           string,
      public fecha:                 string,
      public nota_numerica:         number,
      public nota_cualitativa:      string,
      public adjunto:               string,
      public activo:                number,
      public activoBool:            boolean,

      //Other
      public codigo_curso:          string,
      public codigo_evaluacion:     string,
      public codigo_materia:        string,
      public nombre_alumno:         string,
      public codigo_alumno:         string,
      public dni_alumno:            string,
      public foto_alumno:           string,
      public id_profesor:           number,
      public nombre_profesor:       string,
      public dni_profesor:          string,
      public foto_profesor:         string,
      public id_clase:              number,
      public codigo_clase:          string,
      public id_usr_trans:          number,
      public codigo_tema:           string
    ){ 

    }
  }
  