export class Franja {
  constructor(
    public id_franja: number,
    public desde: string,
    public hasta: string,
    public activo: number,
    public activoBool: boolean,
    public id_usr_trans: number,
    public horario: string = '',
    public horario_verano: number = 1,
    public horario_veranoBool: boolean = true
  ) {}
}
