'use client'
import { useEffect, useMemo, useState } from 'react'
import { useStore, getCycleRange, type Transaction } from '@/store'
import { fmt, fmtDate, fmtMonth } from '@/lib/fmt'
import {
  LayoutDashboard, CreditCard, Building2,
  BarChart2, Settings, Sun, Moon, Plus, X,
  TrendingUp, TrendingDown, Wallet, ChevronLeft, ChevronRight,
  CheckCircle2, AlertCircle,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'

// ─────────────────────────────────────────────────────────────────
// Root
// ─────────────────────────────────────────────────────────────────
export default function App() {
  const { darkMode, activeTab } = useStore()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--color-bg)' }}>
      {activeTab === 'dashboard'    && <Dashboard />}
      {activeTab === 'transactions' && <Transactions />}
      {activeTab === 'banks'        && <Banks />}
      {activeTab === 'reports'      && <Reports />}
      {activeTab === 'settings'     && <SettingsScreen />}
      <TabBar />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Tab Bar
// ─────────────────────────────────────────────────────────────────
function TabBar() {
  const { activeTab, setActiveTab } = useStore()
  const tabs = [
    { id: 'dashboard',    icon: LayoutDashboard, label: 'Início' },
    { id: 'transactions', icon: CreditCard,       label: 'Extrato' },
    { id: 'banks',        icon: Building2,         label: 'Bancos' },
    { id: 'reports',      icon: BarChart2,          label: 'Relatórios' },
    { id: 'settings',     icon: Settings,           label: 'Config' },
  ] as const
  return (
    <nav className="tab-bar">
      {tabs.map(({ id, icon: Icon, label }) => (
        <button key={id} className={`tab-item${activeTab === id ? ' active' : ''}`}
          onClick={() => setActiveTab(id)}>
          <Icon size={22} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}

// ─────────────────────────────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────────────────────────────
function Dashboard() {
  const { cycleStartDay, transactions, accounts, darkMode, toggleDark } = useStore()
  const { cycleRef, start, end } = getCycleRange(cycleStartDay)

  const cycleTxs = useMemo(() =>
    transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end),
    [transactions, start, end]
  )

  const income   = cycleTxs.filter(t => t.type === 'CREDIT').reduce((s, t) => s + t.amount, 0)
  const expenses = cycleTxs.filter(t => t.type === 'DEBIT').reduce((s, t) => s + t.amount, 0)
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)

  const byCategory = useMemo(() => {
    const map: Record<string, { name: string; icon: string; color: string; total: number }> = {}
    cycleTxs.filter(t => t.type === 'DEBIT').forEach(t => {
      if (!map[t.category]) map[t.category] = { name: t.category, icon: t.categoryIcon, color: t.categoryColor, total: 0 }
      map[t.category].total += t.amount
    })
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5)
  }, [cycleTxs])

  return (
    <div style={{ paddingBottom: 80 }}>
      {/* Header */}
      <div className="safe-top" style={{ background: 'var(--color-primary)', padding: '16px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,.7)', margin: 0 }}>Saldo total</p>
            <p className="num fade-up" style={{ fontSize: 32, fontWeight: 700, color: '#fff', margin: '2px 0 0' }}>
              {fmt(totalBalance)}
            </p>
          </div>
          <button onClick={toggleDark} style={{ background: 'rgba(255,255,255,.15)', border: 'none', borderRadius: '50%', width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Income / Expense pills */}
        <div style={{ display: 'flex', gap: 12, paddingBottom: 20 }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.12)', borderRadius: 12, padding: '10px 14px' }} className="fade-up delay-1">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <TrendingUp size={14} color="rgba(255,255,255,.8)" />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', fontWeight: 500 }}>Receitas</span>
            </div>
            <p className="num" style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>{fmt(income, true)}</p>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.12)', borderRadius: 12, padding: '10px 14px' }} className="fade-up delay-2">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <TrendingDown size={14} color="rgba(255,255,255,.8)" />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', fontWeight: 500 }}>Gastos</span>
            </div>
            <p className="num" style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>{fmt(expenses, true)}</p>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>
        {/* Cycle label */}
        <p style={{ fontSize: 12, color: 'var(--color-muted)', marginBottom: 12, textTransform: 'capitalize' }}>
          📅 Ciclo: {fmtMonth(cycleRef)} (dia {cycleStartDay} ao dia {cycleStartDay - 1})
        </p>

        {/* Spending bar */}
        <div className="card fade-up delay-2" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>Gastos vs Receitas</span>
            <span className="num" style={{ fontSize: 13, color: income - expenses >= 0 ? 'var(--color-income)' : 'var(--color-expense)', fontWeight: 700 }}>
              {income - expenses >= 0 ? '+' : ''}{fmt(income - expenses, true)}
            </span>
          </div>
          <div style={{ background: 'var(--color-surface)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(100, income > 0 ? (expenses / income) * 100 : 0)}%`, height: '100%', background: expenses > income ? 'var(--color-expense)' : 'var(--color-income)', borderRadius: 99, transition: 'width .6s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>0%</span>
            <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>{income > 0 ? Math.round((expenses / income) * 100) : 0}% usado</span>
          </div>
        </div>

        {/* Categories */}
        {byCategory.length > 0 && (
          <div className="card fade-up delay-3" style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Principais gastos</p>
            {byCategory.map((cat, i) => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: i < byCategory.length - 1 ? 10 : 0 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: cat.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                  {cat.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{cat.name}</span>
                    <span className="num" style={{ fontSize: 13, fontWeight: 700 }}>{fmt(cat.total, true)}</span>
                  </div>
                  <div style={{ background: 'var(--color-surface)', borderRadius: 99, height: 4 }}>
                    <div style={{ width: `${expenses > 0 ? Math.round((cat.total / expenses) * 100) : 0}%`, height: '100%', background: cat.color, borderRadius: 99 }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recent transactions */}
        <div className="card fade-up delay-4">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 500, margin: 0 }}>Últimas transações</p>
            <button onClick={() => useStore.getState().setActiveTab('transactions')}
              style={{ fontSize: 12, color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              Ver todas
            </button>
          </div>
          {cycleTxs.slice(0, 6).map(tx => <TxRow key={tx.id} tx={tx} />)}
          {cycleTxs.length === 0 && <p style={{ fontSize: 13, color: 'var(--color-muted)', textAlign: 'center', padding: '12px 0' }}>Nenhuma transação neste ciclo</p>}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Transactions
// ─────────────────────────────────────────────────────────────────
function Transactions() {
  const { cycleStartDay, transactions, addTransaction, accounts } = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [filter, setFilter] = useState<'all' | 'CREDIT' | 'DEBIT'>('all')
  const [form, setForm] = useState({ description: '', amount: '', type: 'DEBIT' as 'CREDIT'|'DEBIT', category: 'Outros', categoryIcon: '💳', categoryColor: '#6b7280' })

  const { cycleRef, start, end } = getCycleRange(cycleStartDay)

  const filtered = useMemo(() =>
    transactions
      .filter(t => new Date(t.date) >= start && new Date(t.date) <= end)
      .filter(t => filter === 'all' ? true : t.type === filter)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [transactions, start, end, filter]
  )

  const handleAdd = () => {
    if (!form.description || !form.amount) return
    addTransaction({ ...form, amount: parseFloat(form.amount.replace(',', '.')), date: new Date().toISOString() })
    setShowAdd(false)
    setForm({ description: '', amount: '', type: 'DEBIT', category: 'Outros', categoryIcon: '💳', categoryColor: '#6b7280' })
  }

  return (
    <div style={{ paddingBottom: 80 }}>
      <div className="safe-top" style={{ padding: '16px 16px 12px', background: 'var(--color-bg-card)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Extrato</h1>
          <button onClick={() => setShowAdd(true)} style={{ background: 'var(--color-primary)', border: 'none', borderRadius: 10, padding: '7px 14px', color: '#fff', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <Plus size={15} /> Adicionar
          </button>
        </div>
        <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '0 0 10px', textTransform: 'capitalize' }}>📅 {fmtMonth(cycleRef)}</p>
        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'CREDIT', 'DEBIT'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '5px 14px', borderRadius: 99, border: '1px solid', fontSize: 12, fontWeight: 500, cursor: 'pointer',
                borderColor: filter === f ? 'var(--color-primary)' : 'var(--color-border)',
                background: filter === f ? 'var(--color-primary-l)' : 'transparent',
                color: filter === f ? 'var(--color-primary)' : 'var(--color-muted)' }}>
              {f === 'all' ? 'Todos' : f === 'CREDIT' ? 'Receitas' : 'Gastos'}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '12px 16px' }}>
        {filtered.map(tx => <TxRow key={tx.id} tx={tx} showDate />)}
        {filtered.length === 0 && <p style={{ textAlign: 'center', color: 'var(--color-muted)', padding: '40px 0', fontSize: 14 }}>Nenhuma transação encontrada</p>}
      </div>

      {/* Add modal */}
      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ background: 'var(--color-bg-card)', borderRadius: '20px 20px 0 0', padding: '20px 20px 40px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Nova transação</h2>
              <button onClick={() => setShowAdd(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)' }}><X size={20} /></button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {(['DEBIT', 'CREDIT'] as const).map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                  style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid', cursor: 'pointer', fontWeight: 600, fontSize: 14,
                    borderColor: form.type === t ? (t === 'CREDIT' ? 'var(--color-income)' : 'var(--color-expense)') : 'var(--color-border)',
                    background: form.type === t ? (t === 'CREDIT' ? 'var(--color-income-l)' : 'var(--color-expense-l)') : 'transparent',
                    color: form.type === t ? (t === 'CREDIT' ? 'var(--color-income)' : 'var(--color-expense)') : 'var(--color-muted)' }}>
                  {t === 'DEBIT' ? '↓ Gasto' : '↑ Receita'}
                </button>
              ))}
            </div>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Descrição" style={inputStyle} />
            <input value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="Valor (ex: 150,00)" type="number" inputMode="decimal" style={inputStyle} />
            <button onClick={handleAdd} style={{ width: '100%', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              Salvar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Banks
// ─────────────────────────────────────────────────────────────────
function Banks() {
  const { accounts } = useStore()
  const connected = accounts.filter(a => a.connected)
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0)

  return (
    <div style={{ paddingBottom: 80 }}>
      <div className="safe-top" style={{ padding: '16px 16px 12px', background: 'var(--color-bg-card)', borderBottom: '1px solid var(--color-border)' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Contas conectadas</h1>
        <p style={{ fontSize: 13, color: 'var(--color-muted)', margin: '4px 0 0' }}>{connected.length} conta(s) via Open Finance</p>
      </div>

      <div style={{ padding: '16px' }}>
        <div className="card fade-up" style={{ marginBottom: 12, background: 'var(--color-primary)', border: 'none' }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,.7)', margin: '0 0 4px' }}>Patrimônio total</p>
          <p className="num" style={{ fontSize: 28, fontWeight: 700, color: '#fff', margin: 0 }}>{fmt(totalBalance)}</p>
        </div>

        {accounts.map((acc, i) => (
          <div key={acc.id} className={`card fade-up delay-${i + 1}`} style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                  🏦
                </div>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{acc.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '2px 0 0' }}>{acc.institution}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p className="num" style={{ fontSize: 15, fontWeight: 700, margin: 0, color: acc.balance >= 0 ? 'var(--color-text)' : 'var(--color-expense)' }}>{fmt(acc.balance)}</p>
                <span style={{ fontSize: 11, background: 'var(--color-income-l)', color: 'var(--color-income)', padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>
                  Conectado
                </span>
              </div>
            </div>
          </div>
        ))}

        <div className="card fade-up" style={{ textAlign: 'center', borderStyle: 'dashed', marginTop: 8 }}>
          <p style={{ fontSize: 22, margin: '0 0 6px' }}>🏦</p>
          <p style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px' }}>Conectar novo banco</p>
          <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '0 0 14px' }}>Via Open Finance Brasil • Somente leitura</p>
          <button style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
            Conectar banco
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', background: 'var(--color-info-l)', borderRadius: 12, padding: '10px 12px', marginTop: 12 }}>
          <span style={{ fontSize: 16 }}>🔒</span>
          <p style={{ fontSize: 12, color: 'var(--color-info)', margin: 0, lineHeight: 1.5 }}>
            Acesso somente leitura regulado pelo Banco Central. Você pode revogar a qualquer momento.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Reports
// ─────────────────────────────────────────────────────────────────
function Reports() {
  const { cycleStartDay, transactions, budgets } = useStore()
  const [months] = useState(6)

  const history = useMemo(() => {
    const result = []
    let ref = new Date()
    for (let i = 0; i < months; i++) {
      const { cycleRef, start, end } = getCycleRange(cycleStartDay, ref)
      const txs = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end)
      const income   = txs.filter(t => t.type === 'CREDIT').reduce((s, t) => s + t.amount, 0)
      const expenses = txs.filter(t => t.type === 'DEBIT').reduce((s, t) => s + t.amount, 0)
      const label = new Date(start).toLocaleDateString('pt-BR', { month: 'short' })
      result.unshift({ cycleRef, label, income, expenses, balance: income - expenses })
      ref = new Date(start.getTime() - 1)
    }
    return result
  }, [cycleStartDay, transactions, months])

  const { cycleRef, start, end } = getCycleRange(cycleStartDay)
  const cycleTxs = transactions.filter(t => new Date(t.date) >= start && new Date(t.date) <= end)
  const expenses = cycleTxs.filter(t => t.type === 'DEBIT').reduce((s, t) => s + t.amount, 0)

  const budgetStatus = budgets.map(b => {
    const spent = cycleTxs.filter(t => t.type === 'DEBIT' && t.category === b.category).reduce((s, t) => s + t.amount, 0)
    return { ...b, spent, pct: b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0 }
  })

  const pieData = useMemo(() => {
    const map: Record<string, { name: string; value: number; color: string; icon: string }> = {}
    cycleTxs.filter(t => t.type === 'DEBIT').forEach(t => {
      if (!map[t.category]) map[t.category] = { name: t.category, value: 0, color: t.categoryColor, icon: t.categoryIcon }
      map[t.category].value += t.amount
    })
    return Object.values(map).sort((a, b) => b.value - a.value).slice(0, 6)
  }, [cycleTxs])

  return (
    <div style={{ paddingBottom: 80 }}>
      <div className="safe-top" style={{ padding: '16px 16px 12px', background: 'var(--color-bg-card)', borderBottom: '1px solid var(--color-border)' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Relatórios</h1>
        <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '4px 0 0', textTransform: 'capitalize' }}>{fmtMonth(cycleRef)}</p>
      </div>

      <div style={{ padding: '16px' }}>
        {/* History chart */}
        <div className="card fade-up" style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Histórico 6 meses</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={history} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--color-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `${Math.round(v/1000)}K`} />
              <Tooltip formatter={(v: number) => fmt(v)} labelStyle={{ fontSize: 12 }} contentStyle={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="income"   fill="var(--color-income)"  radius={[4,4,0,0]} name="Receitas" />
              <Bar dataKey="expenses" fill="var(--color-expense)" radius={[4,4,0,0]} name="Gastos" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        {pieData.length > 0 && (
          <div className="card fade-up delay-1" style={{ marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Gastos por categoria</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <PieChart width={120} height={120}>
                <Pie data={pieData} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="value" paddingAngle={2}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
              </PieChart>
              <div style={{ flex: 1 }}>
                {pieData.map(cat => (
                  <div key={cat.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: cat.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{cat.icon} {cat.name}</span>
                    </div>
                    <span className="num" style={{ fontSize: 12, fontWeight: 600 }}>{expenses > 0 ? Math.round((cat.value / expenses) * 100) : 0}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Budgets */}
        <div className="card fade-up delay-2">
          <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>Orçamentos do ciclo</p>
          {budgetStatus.map(b => (
            <div key={b.category} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{b.icon} {b.category}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {b.pct >= 100 ? <AlertCircle size={14} color="var(--color-expense)" /> : b.pct >= 80 ? <AlertCircle size={14} color="var(--color-warning)" /> : <CheckCircle2 size={14} color="var(--color-income)" />}
                  <span className="num" style={{ fontSize: 12, color: 'var(--color-muted)' }}>{fmt(b.spent, true)} / {fmt(b.limit, true)}</span>
                </div>
              </div>
              <div style={{ background: 'var(--color-surface)', borderRadius: 99, height: 6 }}>
                <div style={{ width: `${Math.min(100, b.pct)}%`, height: '100%', borderRadius: 99, transition: 'width .6s',
                  background: b.pct >= 100 ? 'var(--color-expense)' : b.pct >= 80 ? 'var(--color-warning)' : 'var(--color-income)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────────────────────────
function SettingsScreen() {
  const { cycleStartDay, setCycleStartDay, darkMode, toggleDark } = useStore()
  const [showPicker, setShowPicker] = useState(false)
  const [selected, setSelected] = useState(cycleStartDay)
  const { cycleRef } = getCycleRange(cycleStartDay)

  const save = () => { setCycleStartDay(selected); setShowPicker(false) }

  return (
    <div style={{ paddingBottom: 80 }}>
      <div className="safe-top" style={{ padding: '16px 16px 12px', background: 'var(--color-bg-card)', borderBottom: '1px solid var(--color-border)' }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Configurações</h1>
      </div>

      <div style={{ padding: '16px' }}>
        {/* Cycle */}
        <div className="card fade-up" style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Ciclo financeiro</p>
          <button onClick={() => setShowPicker(true)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 22 }}>📅</span>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: 14, fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Dia de início do mês</p>
                <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '2px 0 0' }}>Ciclo começa no dia {cycleStartDay}</p>
              </div>
            </div>
            <span style={{ fontSize: 18, color: 'var(--color-primary)', fontWeight: 700 }}>Dia {cycleStartDay} ›</span>
          </button>
          <div style={{ background: 'var(--color-primary-l)', borderRadius: 10, padding: '8px 12px', marginTop: 12 }}>
            <p style={{ fontSize: 12, color: 'var(--color-primary)', margin: 0 }}>
              💡 Seu ciclo atual: {fmtMonth(cycleRef)}
            </p>
          </div>
        </div>

        {/* Appearance */}
        <div className="card fade-up delay-1" style={{ marginBottom: 12 }}>
          <p style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Aparência</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 22 }}>{darkMode ? '🌙' : '☀️'}</span>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, margin: 0, color: 'var(--color-text)' }}>Tema {darkMode ? 'escuro' : 'claro'}</p>
                <p style={{ fontSize: 12, color: 'var(--color-muted)', margin: '2px 0 0' }}>Alterar aparência do app</p>
              </div>
            </div>
            <button onClick={toggleDark} style={{ width: 48, height: 28, borderRadius: 99, border: 'none', cursor: 'pointer', position: 'relative', transition: 'background .2s',
              background: darkMode ? 'var(--color-primary)' : 'var(--color-surface)' }}>
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', position: 'absolute', top: 4, transition: 'left .2s',
                left: darkMode ? 24 : 4 }} />
            </button>
          </div>
        </div>

        {/* Install */}
        <div className="card fade-up delay-2" style={{ background: 'var(--color-primary)', border: 'none' }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#fff', margin: '0 0 4px' }}>📲 Instalar no celular</p>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,.8)', margin: '0 0 12px', lineHeight: 1.5 }}>
            Toque em "Compartilhar" e depois "Adicionar à tela de início" para instalar como app nativo.
          </p>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.6)', margin: 0 }}>iOS: Safari → Compartilhar → Tela de Início<br />Android: Chrome → Menu → Instalar app</p>
        </div>
      </div>

      {/* Day Picker Modal */}
      {showPicker && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end' }}>
          <div style={{ background: 'var(--color-bg-card)', borderRadius: '20px 20px 0 0', padding: '20px 20px 40px', width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Dia de início do ciclo</h2>
              <button onClick={() => setShowPicker(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)' }}><X size={20} /></button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-muted)', marginBottom: 16 }}>Escolha o dia em que seu salário ou renda principal cai.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 20 }}>
              {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                <button key={d} onClick={() => setSelected(d)} style={{ aspectRatio: '1', borderRadius: 10, border: '1.5px solid', cursor: 'pointer', fontSize: 14, fontWeight: 600, transition: 'all .15s',
                  borderColor: selected === d ? 'var(--color-primary)' : 'var(--color-border)',
                  background: selected === d ? 'var(--color-primary)' : 'transparent',
                  color: selected === d ? '#fff' : 'var(--color-text)' }}>
                  {d}
                </button>
              ))}
            </div>
            {selected && (
              <div style={{ background: 'var(--color-primary-l)', borderRadius: 10, padding: '10px 14px', marginBottom: 16 }}>
                <p style={{ fontSize: 13, color: 'var(--color-primary)', margin: 0, textAlign: 'center', fontWeight: 500 }}>
                  📅 Ciclo: dia {selected} até dia {selected - 1} do mês seguinte
                </p>
              </div>
            )}
            <button onClick={save} style={{ width: '100%', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              Salvar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────
// Shared components
// ─────────────────────────────────────────────────────────────────
function TxRow({ tx, showDate }: { tx: Transaction; showDate?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: tx.categoryColor + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
        {tx.categoryIcon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 500, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.description}</p>
        <p style={{ fontSize: 11, color: 'var(--color-muted)', margin: '1px 0 0' }}>
          {showDate ? fmtDate(tx.date) + ' · ' : ''}{tx.category}
        </p>
      </div>
      <span className="num" style={{ fontSize: 14, fontWeight: 700, flexShrink: 0, color: tx.type === 'CREDIT' ? 'var(--color-income)' : 'var(--color-expense)' }}>
        {tx.type === 'CREDIT' ? '+' : '-'}{fmt(tx.amount, true)}
      </span>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 10, border: '1px solid var(--color-border)',
  background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: 14,
  marginBottom: 12, outline: 'none', fontFamily: 'var(--font-dm-sans)', boxSizing: 'border-box',
}
