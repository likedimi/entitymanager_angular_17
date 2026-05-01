export class CursoMatricula{

  constructor(
    public id_curso_matricula:    number,
    public codigo:                string,
    public fecha_ini:             string,
    public fecha_fin:             string,
    public activo:                number,
    public activoBool:            boolean,
    public id_usr_trans:          number,
    public fecha_ini_datepicker:  string = '1900/01/01',
    public fecha_fin_datepicker:  string = '3000/31/12',
    public cerrar_curso:          number = 0 
  ){ }
}

