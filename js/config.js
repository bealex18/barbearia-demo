// Configuração central da demonstração.
// Tudo que muda de uma barbearia para outra fica aqui: nome, endereço,
// expediente, serviços, barbeiros e contato comercial.
// Este arquivo é importado pelo navegador e pelos testes do Node (sem DOM).

export const CONFIG = Object.freeze({
  shop: {
    name: 'Cadeira Um',
    neighborhood: 'Méier',
    city: 'Rio de Janeiro',
    address: 'Rua Dias da Cruz, 000 · Méier, Rio de Janeiro',
    addressNote: 'Endereço fictício da demonstração',
    // WhatsApp FICTÍCIO da barbearia. Nunca é usado como destinatário:
    // o botão do rodapé abre https://wa.me/?text=... sem número.
    whatsappDisplay: '(21) 90000-0000',
  },

  // 0 = domingo ... 6 = sábado. Terça a sábado.
  hours: {
    openDays: [2, 3, 4, 5, 6],
    open: '09:00',
    close: '20:00',
    breaks: [{ start: '12:00', end: '13:00', label: 'Almoço' }],
  },

  slotStepMinutes: 30,

  services: [
    { id: 'corte', name: 'Corte', duration: 30, description: 'Máquina e tesoura, com acabamento na navalha.' },
    { id: 'barba', name: 'Barba', duration: 25, description: 'Barba aparada e contornada na navalha.' },
    { id: 'sobrancelha', name: 'Sobrancelha', duration: 10, description: 'Limpeza da sobrancelha na navalha.' },
  ],

  // photo: foto do card da Equipe; avatar: rosto quadrado (agendamento e painel). Caminhos relativos à raiz do site.
  // whatsapp: número REAL do barbeiro, só dígitos com DDI (ex.: '5521999999999'). Recebe o aviso de cada
  // agendamento feito pelo site. Vazio = o WhatsApp abre sem destinatário e o cliente escolhe o contato.
  // Fotos ilustrativas (ver assets/img/CREDITS.md).
  barbers: [
    // Fotos recortadas (fundo transparente), mesma escala e cortadas na linha da cintura: 600×740.
    { id: 'caio', name: 'Caio', specialty: 'Cacheados e crespos', photo: 'assets/img/barbeiro-caio.webp', avatar: 'assets/img/barbeiro-caio-rosto.webp', whatsapp: '', photoAlt: 'Caio, barbeiro de cabelo cacheado, de avental preto, segurando máquina e tesoura' },
    { id: 'marcao', name: 'Marcão', specialty: 'Barba e navalha', photo: 'assets/img/barbeiro-marcao.webp', avatar: 'assets/img/barbeiro-marcao-rosto.webp', whatsapp: '', photoAlt: 'Marcão, barbeiro de barba cheia, de avental preto, segurando máquina e tesoura' },
    { id: 'vini', name: 'Vini', specialty: 'Degradê e acabamento', photo: 'assets/img/barbeiro-vini.webp', avatar: 'assets/img/barbeiro-vini-rosto.webp', whatsapp: '', photoAlt: 'Vini, barbeiro sorrindo, de avental preto, segurando tesoura e pente' },
  ],

  // Decisão do dono do projeto: sem preço nas telas do cliente.
  // Mantido aqui para uso futuro; nenhuma tela lê preço enquanto for false.
  showPrices: false,

  // Cartão fidelidade: chave opcional, desligada por padrão (editável no painel).
  loyaltyEnabled: false,
  loyaltyGoal: 10,

  contact: {
    // Número REAL do vendedor (B2B), só dígitos com DDI, ex.: '5521999999999'.
    // Vazio = o botão "Quero para minha barbearia" fica oculto.
    salesWhatsapp: '',
  },

  demo: {
    schemaVersion: 4, // suba ao mudar serviços ou o formato salvo: força o cenário novo
    virtualTime: '09:30', // "agora" simulado sobre o dia da demo
    horizonDays: 7, // dias abertos mostrados à frente (contando hoje)
    absentDays: 30, // mais que isso sem vir = cliente sumido
    pin: '1234',
    sampleClientPhone: '(21) 99999-0000', // cliente de exemplo para testar o reconhecimento
    // Botão "Ver site do cliente / Painel" no topo do site do cliente.
    // true na demo que vai pelo WhatsApp (o barbeiro alterna entre as duas telas).
    // false na versão final: o site não mostra o painel e o barbeiro entra por /painel/.
    showPanelLink: true,
  },

  limits: {
    nameMax: 28,
    neighborhoodMax: 24,
  },
});

export const ACTIVE_STATUSES = Object.freeze(['marcado', 'atendido']);
export const STATUSES = Object.freeze(['marcado', 'atendido', 'cancelado', 'faltou']);

export function getService(id, config = CONFIG) {
  return config.services.find((s) => s.id === id) || null;
}

// Vários serviços no mesmo horário (ex.: Corte + Barba): nomes na ordem da
// configuração e duração somada. null se nenhum serviço válido.
export function serviceCombo(ids, config = CONFIG) {
  const wanted = new Set(Array.isArray(ids) ? ids : [ids]);
  const services = config.services.filter((s) => wanted.has(s.id));
  if (!services.length) return null;
  return {
    ids: services.map((s) => s.id),
    name: services.map((s) => s.name).join(' + '),
    duration: services.reduce((sum, s) => sum + s.duration, 0),
  };
}

// Serviços de um agendamento (agendamentos antigos só têm serviceId).
export function appointmentServiceIds(a) {
  return Array.isArray(a?.serviceIds) && a.serviceIds.length ? a.serviceIds : [a?.serviceId];
}

export function appointmentServiceName(a, config = CONFIG) {
  return serviceCombo(appointmentServiceIds(a), config)?.name ?? '';
}

export function getBarber(id, config = CONFIG) {
  return config.barbers.find((b) => b.id === id) || null;
}
