import { generateId } from '../lib/utils'
import { subDays, addDays, setHours, setMinutes, format } from 'date-fns'

export const DEMO_USER = {
  id: 'user-demo',
  name: 'Ana Souza',
  email: 'demo@agendaflow.com',
  password: 'demo1234',
  phone: '(11) 98765-4321',
  business: 'Studio Ana — Estética e Beleza',
  avatar: null,
  plan: 'Pro',
  workingHours: {
    monday:    { open: true, start: '09:00', end: '19:00' },
    tuesday:   { open: true, start: '09:00', end: '19:00' },
    wednesday: { open: true, start: '09:00', end: '19:00' },
    thursday:  { open: true, start: '09:00', end: '19:00' },
    friday:    { open: true, start: '09:00', end: '18:00' },
    saturday:  { open: true, start: '09:00', end: '14:00' },
    sunday:    { open: false, start: '09:00', end: '13:00' },
  },
  interval: 30,
  notifications: {
    newAppointment: true,
    cancellation: true,
    reminder: true,
    marketing: false,
  },
}

export const SERVICES = [
  { id: 's1', name: 'Corte de Cabelo', description: 'Corte feminino ou masculino com lavagem', duration: 60, price: 80, color: '#6366f1', active: true },
  { id: 's2', name: 'Coloração', description: 'Coloração completa com nutrição', duration: 120, price: 220, color: '#8b5cf6', active: true },
  { id: 's3', name: 'Manicure', description: 'Esmaltação em gel ou esmalte comum', duration: 45, price: 55, color: '#ec4899', active: true },
  { id: 's4', name: 'Pedicure', description: 'Cuidados com os pés e esmaltação', duration: 60, price: 65, color: '#f43f5e', active: true },
  { id: 's5', name: 'Hidratação', description: 'Hidratação profunda com máscara capilar', duration: 90, price: 120, color: '#14b8a6', active: true },
  { id: 's6', name: 'Escova Progressiva', description: 'Progressiva com queratina premium', duration: 180, price: 350, color: '#f59e0b', active: true },
  { id: 's7', name: 'Design de Sobrancelha', description: 'Depilação e design de sobrancelhas', duration: 30, price: 40, color: '#06b6d4', active: true },
  { id: 's8', name: 'Limpeza de Pele', description: 'Limpeza de pele profunda com extração', duration: 60, price: 130, color: '#22c55e', active: true },
  { id: 's9', name: 'Massagem Relaxante', description: 'Massagem corporal relaxante 50 min', duration: 60, price: 160, color: '#f97316', active: false },
]

export const CLIENTS = [
  { id: 'c1',  name: 'Mariana Silva',    phone: '(11) 99123-4567', email: 'mariana.silva@email.com',   notes: 'Prefere produtos sem amônia', active: true,  createdAt: subDays(new Date(), 180).toISOString() },
  { id: 'c2',  name: 'Juliana Costa',    phone: '(11) 98234-5678', email: 'juliana.costa@email.com',   notes: 'Alérgica a sulfato',          active: true,  createdAt: subDays(new Date(), 160).toISOString() },
  { id: 'c3',  name: 'Fernanda Oliveira',phone: '(11) 97345-6789', email: 'fernanda.oli@email.com',    notes: '',                             active: true,  createdAt: subDays(new Date(), 145).toISOString() },
  { id: 'c4',  name: 'Camila Santos',    phone: '(11) 96456-7890', email: 'camila.santos@email.com',   notes: 'Cabelo ressecado',             active: true,  createdAt: subDays(new Date(), 130).toISOString() },
  { id: 'c5',  name: 'Beatriz Lima',     phone: '(11) 95567-8901', email: 'beatriz.lima@email.com',    notes: '',                             active: true,  createdAt: subDays(new Date(), 120).toISOString() },
  { id: 'c6',  name: 'Larissa Ferreira', phone: '(11) 94678-9012', email: 'larissa.f@email.com',       notes: 'Prefere horários matutinos',   active: true,  createdAt: subDays(new Date(), 110).toISOString() },
  { id: 'c7',  name: 'Priscila Rocha',   phone: '(11) 93789-0123', email: 'priscila.r@email.com',      notes: '',                             active: true,  createdAt: subDays(new Date(), 100).toISOString() },
  { id: 'c8',  name: 'Tatiane Alves',    phone: '(11) 92890-1234', email: 'tatiane.a@email.com',       notes: 'Cabelo fino e delicado',       active: true,  createdAt: subDays(new Date(), 95).toISOString() },
  { id: 'c9',  name: 'Vanessa Martins',  phone: '(11) 91901-2345', email: 'vanessa.m@email.com',       notes: '',                             active: true,  createdAt: subDays(new Date(), 88).toISOString() },
  { id: 'c10', name: 'Renata Barbosa',   phone: '(11) 90012-3456', email: 'renata.b@email.com',        notes: 'Diabética — sem depilação',    active: true,  createdAt: subDays(new Date(), 80).toISOString() },
  { id: 'c11', name: 'Aline Cardoso',    phone: '(21) 99111-2233', email: 'aline.c@email.com',         notes: '',                             active: true,  createdAt: subDays(new Date(), 72).toISOString() },
  { id: 'c12', name: 'Patrícia Nunes',   phone: '(21) 98222-3344', email: 'patricia.n@email.com',      notes: 'Pele sensível',                active: true,  createdAt: subDays(new Date(), 65).toISOString() },
  { id: 'c13', name: 'Gabriela Torres',  phone: '(21) 97333-4455', email: 'gabi.torres@email.com',     notes: '',                             active: true,  createdAt: subDays(new Date(), 58).toISOString() },
  { id: 'c14', name: 'Amanda Ramos',     phone: '(21) 96444-5566', email: 'amanda.r@email.com',        notes: 'Gravidez — sem tinta',         active: true,  createdAt: subDays(new Date(), 50).toISOString() },
  { id: 'c15', name: 'Isabela Gomes',    phone: '(21) 95555-6677', email: 'isa.gomes@email.com',       notes: '',                             active: true,  createdAt: subDays(new Date(), 45).toISOString() },
  { id: 'c16', name: 'Carolina Moreira', phone: '(31) 94666-7788', email: 'carol.moreira@email.com',   notes: 'VIP — descontos especiais',    active: true,  createdAt: subDays(new Date(), 38).toISOString() },
  { id: 'c17', name: 'Daniela Pinto',    phone: '(31) 93777-8899', email: 'dani.pinto@email.com',      notes: '',                             active: true,  createdAt: subDays(new Date(), 30).toISOString() },
  { id: 'c18', name: 'Letícia Cruz',     phone: '(31) 92888-9900', email: 'leti.cruz@email.com',       notes: '',                             active: false, createdAt: subDays(new Date(), 25).toISOString() },
  { id: 'c19', name: 'Melissa Araújo',   phone: '(31) 91999-0011', email: 'mel.araujo@email.com',      notes: 'Ex-cliente — retornou',        active: true,  createdAt: subDays(new Date(), 18).toISOString() },
  { id: 'c20', name: 'Vitória Mendes',   phone: '(11) 90000-1122', email: 'vivi.mendes@email.com',     notes: '',                             active: true,  createdAt: subDays(new Date(), 10).toISOString() },
  { id: 'c21', name: 'Sofia Pereira',    phone: '(11) 99887-6655', email: 'sofia.p@email.com',         notes: 'Nova cliente',                 active: true,  createdAt: subDays(new Date(), 5).toISOString() },
  { id: 'c22', name: 'Helena Ribeiro',   phone: '(11) 98776-5544', email: 'helena.r@email.com',        notes: '',                             active: true,  createdAt: subDays(new Date(), 3).toISOString() },
]

function makeDate(daysOffset, hour, minute) {
  const d = daysOffset < 0 ? subDays(new Date(), Math.abs(daysOffset)) : addDays(new Date(), daysOffset)
  return setMinutes(setHours(d, hour), minute).toISOString()
}

export const APPOINTMENTS = [
  // Passados (concluídos/cancelados)
  { id: 'a1',  clientId: 'c1',  serviceId: 's1', datetime: makeDate(-58, 10, 0),  status: 'completed', notes: '',                    price: 80  },
  { id: 'a2',  clientId: 'c2',  serviceId: 's3', datetime: makeDate(-57, 14, 0),  status: 'completed', notes: '',                    price: 55  },
  { id: 'a3',  clientId: 'c3',  serviceId: 's2', datetime: makeDate(-55, 11, 0),  status: 'completed', notes: 'Loiro platinado',      price: 220 },
  { id: 'a4',  clientId: 'c4',  serviceId: 's5', datetime: makeDate(-53, 9, 30),  status: 'completed', notes: '',                    price: 120 },
  { id: 'a5',  clientId: 'c5',  serviceId: 's7', datetime: makeDate(-52, 15, 0),  status: 'cancelled', notes: 'Cliente cancelou',     price: 40  },
  { id: 'a6',  clientId: 'c6',  serviceId: 's6', datetime: makeDate(-50, 10, 0),  status: 'completed', notes: '',                    price: 350 },
  { id: 'a7',  clientId: 'c7',  serviceId: 's8', datetime: makeDate(-48, 14, 30), status: 'completed', notes: 'Pele sensível',        price: 130 },
  { id: 'a8',  clientId: 'c8',  serviceId: 's4', datetime: makeDate(-47, 16, 0),  status: 'completed', notes: '',                    price: 65  },
  { id: 'a9',  clientId: 'c9',  serviceId: 's1', datetime: makeDate(-45, 9, 0),   status: 'completed', notes: '',                    price: 80  },
  { id: 'a10', clientId: 'c10', serviceId: 's3', datetime: makeDate(-44, 11, 30), status: 'completed', notes: '',                    price: 55  },
  { id: 'a11', clientId: 'c11', serviceId: 's2', datetime: makeDate(-42, 13, 0),  status: 'completed', notes: 'Mechas douradas',      price: 220 },
  { id: 'a12', clientId: 'c12', serviceId: 's8', datetime: makeDate(-40, 10, 0),  status: 'cancelled', notes: 'Falta de horário',     price: 130 },
  { id: 'a13', clientId: 'c1',  serviceId: 's5', datetime: makeDate(-38, 14, 0),  status: 'completed', notes: '',                    price: 120 },
  { id: 'a14', clientId: 'c13', serviceId: 's7', datetime: makeDate(-37, 9, 0),   status: 'completed', notes: '',                    price: 40  },
  { id: 'a15', clientId: 'c2',  serviceId: 's4', datetime: makeDate(-35, 15, 30), status: 'completed', notes: '',                    price: 65  },
  { id: 'a16', clientId: 'c14', serviceId: 's1', datetime: makeDate(-34, 10, 0),  status: 'completed', notes: '',                    price: 80  },
  { id: 'a17', clientId: 'c15', serviceId: 's6', datetime: makeDate(-32, 9, 0),   status: 'completed', notes: '',                    price: 350 },
  { id: 'a18', clientId: 'c3',  serviceId: 's3', datetime: makeDate(-30, 14, 0),  status: 'completed', notes: '',                    price: 55  },
  { id: 'a19', clientId: 'c16', serviceId: 's2', datetime: makeDate(-28, 11, 0),  status: 'completed', notes: 'Ruivo intenso',        price: 220 },
  { id: 'a20', clientId: 'c4',  serviceId: 's7', datetime: makeDate(-26, 16, 0),  status: 'cancelled', notes: '',                    price: 40  },
  { id: 'a21', clientId: 'c17', serviceId: 's5', datetime: makeDate(-25, 10, 30), status: 'completed', notes: '',                    price: 120 },
  { id: 'a22', clientId: 'c5',  serviceId: 's8', datetime: makeDate(-23, 14, 0),  status: 'completed', notes: '',                    price: 130 },
  { id: 'a23', clientId: 'c6',  serviceId: 's1', datetime: makeDate(-22, 9, 0),   status: 'completed', notes: '',                    price: 80  },
  { id: 'a24', clientId: 'c18', serviceId: 's4', datetime: makeDate(-20, 15, 0),  status: 'completed', notes: '',                    price: 65  },
  { id: 'a25', clientId: 'c7',  serviceId: 's3', datetime: makeDate(-18, 11, 0),  status: 'completed', notes: '',                    price: 55  },
  { id: 'a26', clientId: 'c19', serviceId: 's2', datetime: makeDate(-16, 10, 0),  status: 'completed', notes: 'Retoque',             price: 220 },
  { id: 'a27', clientId: 'c8',  serviceId: 's6', datetime: makeDate(-15, 9, 0),   status: 'cancelled', notes: 'Remarcou',            price: 350 },
  { id: 'a28', clientId: 'c9',  serviceId: 's7', datetime: makeDate(-13, 14, 30), status: 'completed', notes: '',                    price: 40  },
  { id: 'a29', clientId: 'c20', serviceId: 's1', datetime: makeDate(-12, 10, 0),  status: 'completed', notes: 'Primeira visita',      price: 80  },
  { id: 'a30', clientId: 'c10', serviceId: 's5', datetime: makeDate(-10, 11, 0),  status: 'completed', notes: '',                    price: 120 },
  { id: 'a31', clientId: 'c11', serviceId: 's8', datetime: makeDate(-8,  14, 0),  status: 'completed', notes: '',                    price: 130 },
  { id: 'a32', clientId: 'c1',  serviceId: 's2', datetime: makeDate(-7,  9, 30),  status: 'completed', notes: 'Loiro com mechas',     price: 220 },
  { id: 'a33', clientId: 'c12', serviceId: 's3', datetime: makeDate(-6,  16, 0),  status: 'completed', notes: '',                    price: 55  },
  { id: 'a34', clientId: 'c13', serviceId: 's4', datetime: makeDate(-5,  10, 0),  status: 'completed', notes: '',                    price: 65  },
  { id: 'a35', clientId: 'c21', serviceId: 's1', datetime: makeDate(-4,  14, 30), status: 'completed', notes: 'Nova cliente',         price: 80  },
  { id: 'a36', clientId: 'c14', serviceId: 's7', datetime: makeDate(-3,  9, 0),   status: 'completed', notes: '',                    price: 40  },
  { id: 'a37', clientId: 'c22', serviceId: 's5', datetime: makeDate(-2,  11, 30), status: 'completed', notes: '',                    price: 120 },
  { id: 'a38', clientId: 'c15', serviceId: 's3', datetime: makeDate(-1,  15, 0),  status: 'completed', notes: '',                    price: 55  },
  // Hoje
  { id: 'a39', clientId: 'c16', serviceId: 's1', datetime: makeDate(0,  9, 0),   status: 'confirmed', notes: '',                    price: 80  },
  { id: 'a40', clientId: 'c2',  serviceId: 's2', datetime: makeDate(0,  10, 30), status: 'confirmed', notes: 'Mechas',               price: 220 },
  { id: 'a41', clientId: 'c17', serviceId: 's7', datetime: makeDate(0,  13, 0),  status: 'pending',   notes: '',                    price: 40  },
  { id: 'a42', clientId: 'c5',  serviceId: 's4', datetime: makeDate(0,  14, 30), status: 'confirmed', notes: '',                    price: 65  },
  { id: 'a43', clientId: 'c8',  serviceId: 's8', datetime: makeDate(0,  16, 0),  status: 'pending',   notes: 'Pele oleosa',         price: 130 },
  // Futuros
  { id: 'a44', clientId: 'c18', serviceId: 's6', datetime: makeDate(1,  10, 0),  status: 'confirmed', notes: '',                    price: 350 },
  { id: 'a45', clientId: 'c19', serviceId: 's1', datetime: makeDate(1,  14, 0),  status: 'confirmed', notes: '',                    price: 80  },
  { id: 'a46', clientId: 'c20', serviceId: 's3', datetime: makeDate(2,  9, 0),   status: 'pending',   notes: '',                    price: 55  },
  { id: 'a47', clientId: 'c21', serviceId: 's5', datetime: makeDate(2,  15, 30), status: 'confirmed', notes: '',                    price: 120 },
  { id: 'a48', clientId: 'c1',  serviceId: 's7', datetime: makeDate(3,  10, 0),  status: 'confirmed', notes: '',                    price: 40  },
  { id: 'a49', clientId: 'c22', serviceId: 's2', datetime: makeDate(3,  13, 0),  status: 'pending',   notes: 'Primeira coloração',  price: 220 },
  { id: 'a50', clientId: 'c3',  serviceId: 's8', datetime: makeDate(5,  9, 30),  status: 'confirmed', notes: '',                    price: 130 },
  { id: 'a51', clientId: 'c4',  serviceId: 's1', datetime: makeDate(7,  11, 0),  status: 'confirmed', notes: '',                    price: 80  },
  { id: 'a52', clientId: 'c6',  serviceId: 's6', datetime: makeDate(8,  9, 0),   status: 'pending',   notes: '',                    price: 350 },
  { id: 'a53', clientId: 'c9',  serviceId: 's4', datetime: makeDate(10, 14, 0),  status: 'confirmed', notes: '',                    price: 65  },
  { id: 'a54', clientId: 'c11', serviceId: 's3', datetime: makeDate(12, 10, 30), status: 'pending',   notes: '',                    price: 55  },
  { id: 'a55', clientId: 'c13', serviceId: 's5', datetime: makeDate(14, 15, 0),  status: 'confirmed', notes: '',                    price: 120 },
]

export function seedLocalStorage() {
  if (!localStorage.getItem('af_seeded')) {
    localStorage.setItem('af_user', JSON.stringify(DEMO_USER))
    localStorage.setItem('af_services', JSON.stringify(SERVICES))
    localStorage.setItem('af_clients', JSON.stringify(CLIENTS))
    localStorage.setItem('af_appointments', JSON.stringify(APPOINTMENTS))
    localStorage.setItem('af_theme', 'dark')
    localStorage.setItem('af_seeded', '1')
  }
}
