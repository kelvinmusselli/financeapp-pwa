'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Transaction {
  id: string
  description: string
  amount: number
  type: 'CREDIT' | 'DEBIT'
  category: string
  categoryIcon: string
  categoryColor: string
  date: string // ISO
  cycleRef: string
}

export interface Budget {
  category: string
  icon: string
  color: string
  limit: number
  cycleRef: string
}

export interface Account {
  id: string
  name: string
  institution: string
  type: string
  balance: number
  connected: boolean
}

interface AppState {
  cycleStartDay: number
  darkMode: boolean
  accounts: Account[]
  transactions: Transaction[]
  budgets: Budget[]
  activeTab: 'dashboard' | 'transactions' | 'banks' | 'reports' | 'settings'

  setCycleStartDay: (day: number) => void
  toggleDark: () => void
  setActiveTab: (t: AppState['activeTab']) => void
  addTransaction: (t: Omit<Transaction, 'id' | 'cycleRef'>) => void
}

// ── Ciclo financeiro ──────────────────────────────────────────────
export function getCycleRange(startDay: number, ref?: Date) {
  const now = ref ?? new Date()
  const d = now.getDate()
  const m = now.getMonth()
  const y = now.getFullYear()
  let sm: number, sy: number
  if (d >= startDay) { sm = m; sy = y }
  else { sm = m === 0 ? 11 : m - 1; sy = m === 0 ? y - 1 : y }
  const start = new Date(sy, sm, startDay)
  const end   = new Date(sy, sm + 1, startDay - 1, 23, 59, 59)
  const cycleRef = `${sy}-${String(sm + 1).padStart(2, '0')}`
  return { start, end, cycleRef }
}

export function getCycleRef(startDay: number, date: Date) {
  return getCycleRange(startDay, date).cycleRef
}

// ── Demo data ─────────────────────────────────────────────────────
const today = new Date()
const mkDate = (daysAgo: number) => {
  const d = new Date(today); d.setDate(d.getDate() - daysAgo)
  return d.toISOString()
}

const DEMO_TRANSACTIONS: Transaction[] = [
  { id:'1', description:'Salário',         amount:6500,  type:'CREDIT', category:'Salário',      categoryIcon:'💰', categoryColor:'#059669', date: mkDate(2),  cycleRef:'' },
  { id:'2', description:'Supermercado',    amount:420,   type:'DEBIT',  category:'Alimentação',  categoryIcon:'🛒', categoryColor:'#f59e0b', date: mkDate(1),  cycleRef:'' },
  { id:'3', description:'Uber',            amount:32,    type:'DEBIT',  category:'Transporte',   categoryIcon:'🚗', categoryColor:'#3b82f6', date: mkDate(1),  cycleRef:'' },
  { id:'4', description:'Netflix',         amount:55.90, type:'DEBIT',  category:'Lazer',        categoryIcon:'🎬', categoryColor:'#8b5cf6', date: mkDate(3),  cycleRef:'' },
  { id:'5', description:'Farmácia',        amount:89,    type:'DEBIT',  category:'Saúde',        categoryIcon:'💊', categoryColor:'#ef4444', date: mkDate(4),  cycleRef:'' },
  { id:'6', description:'Aluguel',         amount:1800,  type:'DEBIT',  category:'Moradia',      categoryIcon:'🏠', categoryColor:'#64748b', date: mkDate(5),  cycleRef:'' },
  { id:'7', description:'Freelance',       amount:1200,  type:'CREDIT', category:'Renda Extra',  categoryIcon:'💻', categoryColor:'#059669', date: mkDate(6),  cycleRef:'' },
  { id:'8', description:'iFood',           amount:78,    type:'DEBIT',  category:'Alimentação',  categoryIcon:'🍔', categoryColor:'#f59e0b', date: mkDate(7),  cycleRef:'' },
  { id:'9', description:'Academia',        amount:120,   type:'DEBIT',  category:'Saúde',        categoryIcon:'💪', categoryColor:'#ef4444', date: mkDate(8),  cycleRef:'' },
  { id:'10',description:'Spotify',         amount:21.90, type:'DEBIT',  category:'Lazer',        categoryIcon:'🎵', categoryColor:'#8b5cf6', date: mkDate(9),  cycleRef:'' },
  { id:'11',description:'Restaurante',     amount:145,   type:'DEBIT',  category:'Alimentação',  categoryIcon:'🍽️', categoryColor:'#f59e0b', date: mkDate(10), cycleRef:'' },
  { id:'12',description:'Combustível',     amount:230,   type:'DEBIT',  category:'Transporte',   categoryIcon:'⛽', categoryColor:'#3b82f6', date: mkDate(12), cycleRef:'' },
]

const DEMO_BUDGETS: Budget[] = [
  { category:'Alimentação', icon:'🛒', color:'#f59e0b', limit:800,  cycleRef:'' },
  { category:'Transporte',  icon:'🚗', color:'#3b82f6', limit:400,  cycleRef:'' },
  { category:'Lazer',       icon:'🎬', color:'#8b5cf6', limit:200,  cycleRef:'' },
  { category:'Saúde',       icon:'💊', color:'#ef4444', limit:300,  cycleRef:'' },
  { category:'Moradia',     icon:'🏠', color:'#64748b', limit:2000, cycleRef:'' },
]

const DEMO_ACCOUNTS: Account[] = [
  { id:'1', name:'Conta Corrente',   institution:'Nubank',     type:'CHECKING',    balance:3240.50,  connected:true  },
  { id:'2', name:'Conta Poupança',   institution:'Itaú',       type:'SAVINGS',     balance:12800.00, connected:true  },
  { id:'3', name:'Cartão de Crédito',institution:'Inter',      type:'CREDIT_CARD', balance:-1450.00, connected:true  },
]

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      cycleStartDay: 1,
      darkMode: false,
      accounts: DEMO_ACCOUNTS,
      transactions: DEMO_TRANSACTIONS,
      budgets: DEMO_BUDGETS,
      activeTab: 'dashboard',

      setCycleStartDay: (day) => set({ cycleStartDay: day }),
      toggleDark: () => set((s) => ({ darkMode: !s.darkMode })),
      setActiveTab: (t) => set({ activeTab: t }),

      addTransaction: (tx) => {
        const { cycleStartDay } = get()
        const cycleRef = getCycleRef(cycleStartDay, new Date(tx.date))
        set((s) => ({
          transactions: [
            { ...tx, id: String(Date.now()), cycleRef },
            ...s.transactions,
          ],
        }))
      },
    }),
    { name: 'financeapp-storage' }
  )
)
