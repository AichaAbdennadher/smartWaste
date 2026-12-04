import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Clock,
  Cpu,
  LayoutDashboard,
  Leaf,
  Menu,
  PlusCircle,
  ScanSearch,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { API_CONFIG } from '../../services/wasteApi'
import { useWaste } from '../../context/WasteContext'

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Tableau de bord',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/analyze',
    label: 'Analyser une image',
    icon: ScanSearch,
  },
  {
    to: '/results',
    label: 'Résultats détaillés',
    icon: BarChart3,
  },
  {
    to: '/history',
    label: 'Historique',
    icon: Clock,
  },
]

const PAGE_META = {
  '/': {
    title: 'Tableau de bord',
    subtitle: 'Vue globale de la détection intelligente et de la valorisation des déchets',
  },
  '/analyze': {
    title: 'Analyse des déchets',
    subtitle: 'Importez une image pour lancer la détection, la segmentation et le scoring IA',
  },
  '/results': {
    title: 'Résultats d’analyse',
    subtitle: 'Métriques de criticité, recyclabilité et inventaire complet des déchets détectés',
  },
  '/history': {
    title: 'Historique des analyses',
    subtitle: 'Consultez, filtrez et comparez vos inspections environnementales précédentes',
  },
}

export function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { globalStats } = useWaste()

  const baseRoute = location.pathname.startsWith('/results')
    ? '/results'
    : location.pathname
  const meta = PAGE_META[baseRoute] || PAGE_META['/']

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
        <div
          onClick={() => {
            navigate('/')
            setMobileOpen(false)
          }}
          className="flex cursor-pointer items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-600/20">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-extrabold tracking-tight text-slate-900">
              Smart Waste <span className="text-emerald-600">AI</span>
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              Eco-Vision Analytics
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary CTA */}
      <div className="px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            navigate('/analyze')
            setMobileOpen(false)
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <PlusCircle className="h-4 w-4" />
          Nouvelle analyse
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Navigation
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emerald-50 text-emerald-700 shadow-2xs ring-1 ring-emerald-200/70'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom API / Simulation Status Card */}
      <div className="border-t border-slate-100 p-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Cpu className="h-3.5 w-3.5 text-emerald-600" />
              Moteur IA
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {API_CONFIG.useMock ? 'Simulation' : 'FastAPI'}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
            Prêt pour connexion HTTP FastAPI (<code className="text-[10px] text-slate-700">/api/v1/analyze</code>).
          </p>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500">
            <span>Analyses enregistrées</span>
            <span className="font-semibold text-slate-800">{globalStats.totalAnalyses}</span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-700 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Taux de recyclabilité : {globalStats.avgRecyclability}%
              </div>
              <button
                type="button"
                onClick={() => navigate('/analyze')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 sm:text-sm"
              >
                <ScanSearch className="h-4 w-4" />
                <span className="hidden sm:inline">Lancer une analyse</span>
                <span className="sm:hidden">Analyser</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
