import { useMemo, useState } from 'react'
import {
  Leaf,
  LineChart,
  Stethoscope,
  User as UserIcon,
  Menu,
  X,
} from 'lucide-react'
import MarketPricesPage from './pages/MarketPricesPage.jsx'
import DiagnosisPage from './pages/DiagnosisPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

const NAV = [
  { key: 'market', label: 'Market Prices', icon: LineChart, hint: 'Today’s rates' },
  { key: 'diagnosis', label: 'Disease Diagnosis', icon: Stethoscope, hint: 'Upload leaf photo' },
  { key: 'profile', label: 'Profile', icon: UserIcon, hint: 'Your details' },
]

function App() {
  const [active, setActive] = useState('market')
  const [mobileOpen, setMobileOpen] = useState(false)

  const ActivePage = useMemo(() => {
    if (active === 'diagnosis') return DiagnosisPage
    if (active === 'profile') return ProfilePage
    return MarketPricesPage
  }, [active])

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-emerald-50/30 to-white text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        {/* Sidebar */}
        <aside className="hidden w-80 shrink-0 border-r border-emerald-100/70 bg-white/70 backdrop-blur md:flex md:flex-col">
          <div className="flex items-center gap-3 px-6 py-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold tracking-tight">KrishiConnect</p>
              <p className="text-sm text-slate-500">Farmer dashboard</p>
            </div>
          </div>

          <nav className="px-3">
            {NAV.map((item) => {
              const Icon = item.icon
              const selected = active === item.key
              return (
                <button
                  key={item.key}
                  onClick={() => setActive(item.key)}
                  className={[
                    'mb-2 flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left',
                    'transition focus:outline-none focus:ring-4 focus:ring-emerald-200/60',
                    selected
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-800 hover:bg-emerald-50',
                  ].join(' ')}
                >
                  <div
                    className={[
                      'flex h-10 w-10 items-center justify-center rounded-2xl',
                      selected ? 'bg-white/15' : 'bg-emerald-50 text-emerald-700',
                    ].join(' ')}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold">{item.label}</p>
                    <p
                      className={[
                        'truncate text-sm',
                        selected ? 'text-white/80' : 'text-slate-500',
                      ].join(' ')}
                    >
                      {item.hint}
                    </p>
                  </div>
                </button>
              )
            })}
          </nav>

          <div className="mt-auto px-6 py-6">
            <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white px-5 py-4">
              <p className="text-sm font-semibold text-emerald-900">
                Tip for farmers
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Check market prices daily and compare min/max before selling.
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-80 bg-white shadow-xl">
              <div className="flex items-center justify-between px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold tracking-tight">
                      KrishiConnect
                    </p>
                    <p className="text-xs text-slate-500">Dashboard</p>
                  </div>
                </div>
                <button
                  className="rounded-lg p-2 hover:bg-slate-100"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="px-3">
                {NAV.map((item) => {
                  const Icon = item.icon
                  const selected = active === item.key
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setActive(item.key)
                        setMobileOpen(false)
                      }}
                      className={[
                        'mb-1 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm',
                        'transition',
                        selected
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-emerald-50',
                      ].join(' ')}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>
        ) : null}

        {/* Main */}
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-emerald-100/70 bg-white/70 px-4 py-4 backdrop-blur md:px-6">
            <button
              className="rounded-xl p-2 hover:bg-emerald-50 md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5 text-slate-700" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-slate-900">
                {NAV.find((n) => n.key === active)?.label}
              </p>
              <p className="truncate text-sm text-slate-500">
                Simple, fast, and made for mobile use in the field.
              </p>
            </div>
          </header>

          <div className="flex-1 p-4 md:p-6">
            <ActivePage />
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
