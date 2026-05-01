export interface HorarioCurso {
  id_horario_curso: number;
  id_curso_matricula: number;
  curso?: string;
  id_evaluacion: number;
  evaluacion?: string;
  id_clase: number;
  clase?: string;
  id_materia: number;
  materia?: string;
  id_sala: number;
  sala?: string;
  id_franja: number;
  horario?: string;
  id_dia_semana: number;
  dia_semana?: string;
  id_profesor: number;
  num_profesor?: string;
  nombre_completo?: string;
  foto?: string;
  activo: number;
  activoBool?: string;
  id_usr_trans?: number;
}
