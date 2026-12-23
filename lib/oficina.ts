// Dados da oficina usados no site inteiro.
// Preencha endereço e horário reais antes de publicar (ou use as variáveis de ambiente).

export const OFICINA = {
  nome: 'OrçaCar',
  slogan: 'Oficina mecânica com orçamento online e horário marcado',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? '5511999999999',
  endereco: process.env.NEXT_PUBLIC_ENDERECO ?? '',
  cidade: process.env.NEXT_PUBLIC_CIDADE ?? '',
  mapa: process.env.NEXT_PUBLIC_MAPA_URL ?? '',
  horario: [
    { dias: 'Segunda a sexta', horas: '8h às 18h' },
    { dias: 'Sábado', horas: '8h às 12h' },
  ],
  // Horários oferecidos no agendamento (de hora em hora)
  slots: ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
  slotsSabado: ['08:00', '09:00', '10:00', '11:00'],
}

export function linkWhatsApp(texto?: string) {
  const base = `https://wa.me/${OFICINA.whatsapp}`
  return texto ? `${base}?text=${encodeURIComponent(texto)}` : base
}
