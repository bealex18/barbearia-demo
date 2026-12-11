import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';
import { availableSlots, checkInterval, computeDemoToday, isOpenDay, openDaysFrom, pickBarber } from '../js/availability.js';

// Serviços longos só para testar o motor: a barbearia tem só Corte, Barba e Sobrancelha.
const TEST = { ...CONFIG, services: [...CONFIG.services, { id: 'longo40', name: 'Longo 40', duration: 40 }, { id: 'longo50', name: 'Longo 50', duration: 50 }] };
const DAY = '2026-12-09'; // quarta-feira (aberto)
const appt = (o) => ({ id: Math.random().toString(36), status: 'marcado', dateKey: DAY, ...o });

test('demoToday: dia aberto usa hoje', () => {
  const r = computeDemoToday(new Date(2026, 11, 9, 22, 0));
  assert.equal(r.todayKey, '2026-12-09');
  assert.equal(r.realClosed, false);
});

test('demoToday: domingo e segunda pulam para terça', () => {
  for (const d of [13, 14]) {
    const r = computeDemoToday(new Date(2026, 11, d, 10, 0));
    assert.equal(r.todayKey, '2026-12-15');
    assert.equal(r.realClosed, true);
  }
});

test('openDaysFrom conta só dias abertos', () => {
  const days = openDaysFrom('2026-12-09', 7);
  assert.equal(days.length, 7);
  assert.deepEqual(days, ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-15', '2026-12-16', '2026-12-17']);
  assert.ok(days.every((k) => isOpenDay(k)));
});

test('serviço de 50 min às 09:00 bloqueia 09:00 e 09:30, libera 10:00', () => {
  const appointments = [appt({ barberId: 'caio', time: '09:00', duration: 50 })];
  const slots = availableSlots({ dateKey: DAY, serviceId: 'corte', barberId: 'caio', appointments }).map((s) => s.time);
  assert.ok(!slots.includes('09:00'));
  assert.ok(!slots.includes('09:30'));
  assert.ok(slots.includes('10:00'));
});

test('duração integral: serviço de 40 min não cabe às 11:30 por causa do almoço', () => {
  const slots = availableSlots({ dateKey: DAY, serviceId: 'longo40', config: TEST, barberId: 'caio' }).map((s) => s.time);
  assert.ok(slots.includes('11:00'));
  assert.ok(!slots.includes('11:30'));
  assert.ok(!slots.includes('12:00'));
  assert.ok(!slots.includes('12:30'));
  assert.ok(slots.includes('13:00'));
});

test('duração integral: não passa do fechamento', () => {
  const slots = availableSlots({ dateKey: DAY, serviceId: 'longo50', config: TEST, barberId: 'caio' }).map((s) => s.time);
  assert.ok(slots.includes('19:00'));
  assert.ok(!slots.includes('19:30')); // 19:30 + 50 > 20:00
  const curto = availableSlots({ dateKey: DAY, serviceId: 'sobrancelha', barberId: 'caio' }).map((s) => s.time);
  assert.ok(curto.includes('19:30'));
});

test('serviço novo não pode invadir um agendamento que começa no meio', () => {
  const appointments = [appt({ barberId: 'caio', time: '10:30', duration: 30 })];
  const slots = availableSlots({ dateKey: DAY, serviceId: 'longo40', config: TEST, barberId: 'caio', appointments }).map((s) => s.time);
  assert.ok(!slots.includes('10:00')); // 10:00–10:40 sobrepõe 10:30
  assert.ok(slots.includes('09:30')); // 09:30–10:10 cabe
});

test('cancelado e faltou liberam a agenda', () => {
  const appointments = [
    appt({ barberId: 'caio', time: '09:00', duration: 30, status: 'cancelado' }),
    appt({ barberId: 'caio', time: '10:00', duration: 30, status: 'faltou' }),
  ];
  const slots = availableSlots({ dateKey: DAY, serviceId: 'corte', barberId: 'caio', appointments }).map((s) => s.time);
  assert.ok(slots.includes('09:00'));
  assert.ok(slots.includes('10:00'));
});

test('horário anterior ao "agora" simulado não aparece', () => {
  const now = { dateKey: DAY, minutes: 570 };
  const slots = availableSlots({ dateKey: DAY, serviceId: 'corte', barberId: 'caio', now }).map((s) => s.time);
  assert.equal(slots[0], '09:30');
  assert.equal(checkInterval({ barberId: 'caio', dateKey: DAY, time: '09:00', duration: 30, now }).reason, 'passou');
});

test('dia fechado não tem horários', () => {
  assert.deepEqual(availableSlots({ dateKey: '2026-12-13', serviceId: 'corte' }), []);
});

test('Qualquer barbeiro: empate escolhe o primeiro da configuração', () => {
  assert.equal(pickBarber({ dateKey: DAY, time: '10:00', duration: 30, appointments: [] }), CONFIG.barbers[0].id);
});

test('Qualquer barbeiro: escolhe quem tem menos agendamentos ativos no dia', () => {
  const appointments = [
    appt({ barberId: 'caio', time: '15:00', duration: 30 }),
    appt({ barberId: 'marcao', time: '16:00', duration: 30 }),
    appt({ barberId: 'vini', time: '17:00', duration: 30, status: 'cancelado' }), // não conta
  ];
  assert.equal(pickBarber({ dateKey: DAY, time: '10:00', duration: 30, appointments }), 'vini');
});

test('Qualquer barbeiro: precisa estar livre durante TODA a duração', () => {
  const appointments = [
    appt({ barberId: 'caio', time: '09:30', duration: 30 }), // caio ocupado no fim do intervalo
    appt({ barberId: 'marcao', time: '15:00', duration: 30 }),
    appt({ barberId: 'marcao', time: '16:00', duration: 30 }),
  ];
  // vini livre e com 0; mas testamos o caso em que vini também está ocupado
  appointments.push(appt({ barberId: 'vini', time: '09:00', duration: 25 }));
  const chosen = pickBarber({ dateKey: DAY, time: '09:00', duration: 50, appointments });
  assert.equal(chosen, 'marcao');
  const slots = availableSlots({ dateKey: DAY, serviceId: 'longo50', config: TEST, barberId: 'any', appointments });
  assert.equal(slots.find((s) => s.time === '09:00').barberId, 'marcao');
});

test('Qualquer barbeiro: ninguém livre = sem horário', () => {
  const appointments = CONFIG.barbers.map((b) => appt({ barberId: b.id, time: '10:00', duration: 30 }));
  const slots = availableSlots({ dateKey: DAY, serviceId: 'corte', barberId: 'any', appointments }).map((s) => s.time);
  assert.ok(!slots.includes('10:00'));
});
