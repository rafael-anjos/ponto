export function horarioParaMinutos(horario: string): number {
  const [horas, minutos] = horario.split(':').map(Number);
  return horas * 60 + minutos;
}

export function minutosParaHorario(minutos: number): string {
  const sinal = minutos < 0 ? '-' : '';
  const absolutos = Math.abs(minutos);
  const horas = Math.floor(absolutos / 60);
  const mins = absolutos % 60;
  return `${sinal}${horas}h${String(mins).padStart(2, '0')}`;
}