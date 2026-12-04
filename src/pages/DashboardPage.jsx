import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  MapPin,
  PackageSearch,
  Recycle,
  ScanSearch,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CATEGORY_LIST, getCriticalityFromScore } from '../constants/wasteCategories'
import { useWaste } from '../context/WasteContext'
import { StatCard } from '../components/ui/StatCard'
import { CriticalityBadge } from '../components/ui/Badges'
import { formatDateFr } from '../utils/formatters'

export function DashboardPage() {
  const navigate = useNavigate()
  const { analyses, globalStats } = useWaste()

  const categoryChartData = useMemo(() => {
    const counts = globalStats.categoryCounts || {}
    return CATEGORY_LIST.map((cat) => ({
      id: cat.id,
      name: cat.shortLabel,
      fullName: cat.label,
      count: counts[cat.id] || 0,
      color: cat.color,
    }))
  }, [globalStats])

  const recyclabilityPieData = useMemo(() => {
    const recyclable = analyses.reduce((acc, a) => acc + a.recyclableCount, 0)
    const nonRecyclable = analyses.reduce((acc, a) => acc + a.nonRecyclableCount, 0)
    return [
      { name: 'Recyclables', value: recyclable, color: '#10B981' },
      { name: 'Non recyclables', value: nonRecyclable, color: '#94A3B8' },
    ]
  }, [analyses])

  const avgCritLevel = getCriticalityFromScore(globalStats.avgCriticality)

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero / Project Presentation */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-6 text-white shadow-lg shadow-emerald-900/10 sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-300/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-emerald-200" />
              Intelligence Artificielle & Gestion Environnementale
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Smart Waste AI — Détection, Segmentation & Criticité des Déchets
            </h2>
            <p className="text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Importez une photo terrain pour identifier automatiquement les déchets en 6 catégories,
              visualiser les masques de segmentation, évaluer le score de criticité (0 à 100) et optimiser
              le taux de recyclabilité.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/analyze')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700 shadow-md transition hover:bg-emerald-50 active:scale-[0.98]"
            >
              <ScanSearch className="h-4 w-4" />
              Lancer une nouvelle analyse
            </button>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Voir l’historique
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Global KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Déchets détectés"
          value={globalStats.totalDetections}
          subtitle={`Sur ${globalStats.totalAnalyses} analyses réalisées`}
          trend="+14% cette semaine"
          icon={PackageSearch}
          accent="emerald"
        />
        <StatCard
          title="Taux de recyclabilité"
          value={`${globalStats.avgRecyclability}%`}
          subtitle="Part valorisable en filière de tri"
          trend="Objectif ≥ 70%"
          icon={Recycle}
          accent="sky"
        />
        <StatCard
          title="Criticité moyenne"
          value={`${globalStats.avgCriticality}/100`}
          subtitle={`Niveau global : ${avgCritLevel.toUpperCase()}`}
          icon={AlertTriangle}
          accent={globalStats.avgCriticality >= 60 ? 'red' : 'amber'}
        />
        <StatCard
          title="Déchets dangereux"
          value={globalStats.hazardousCount}
          subtitle="Éléments nécessitant filière spéciale"
          icon={ShieldAlert}
          accent="red"
        />
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category Distribution Bar Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Répartition des déchets par catégorie
              </h3>
              <p className="text-xs text-slate-500">
                Volume cumulé détecté sur les 6 catégories officielles
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              6 catégories suivies
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value} déchet(s)`, 'Détectés']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={46}>
                  {categoryChartData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recyclability Donut */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Indice de recyclabilité
            </h3>
            <p className="text-xs text-slate-500">
              Proportion globale recyclable vs non recyclable
            </p>
          </div>

          <div className="relative my-2 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={recyclabilityPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  strokeWidth={0}
                >
                  {recyclabilityPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-extrabold text-emerald-600">
                {globalStats.avgRecyclability}%
              </span>
              <span className="text-[11px] font-medium text-slate-500">Recyclable</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
            {recyclabilityPieData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-1.5 font-medium text-slate-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Analyses */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Dernières analyses effectuées
            </h3>
            <p className="text-xs text-slate-500">
              Cliquez sur une analyse pour ouvrir le rapport détaillé et la segmentation
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Tout afficher
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {analyses.slice(0, 4).map((analysis) => (
            <article
              key={analysis.id}
              onClick={() => navigate(`/results/${analysis.id}`)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={analysis.imageUrl}
                  alt={analysis.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-2.5 left-2.5">
                  <CriticalityBadge
                    level={analysis.criticalityLevel}
                    score={analysis.criticalityScore}
                    showScore
                  />
                </div>
                <div className="absolute right-2.5 bottom-2.5 rounded-lg bg-slate-900/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                  {analysis.totalWasteCount} déchets
                </div>
              </div>

              <div className="space-y-2 p-4">
                <h4 className="line-clamp-1 font-display text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                  {analysis.title}
                </h4>
                <div className="space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {analysis.location}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {formatDateFr(analysis.date)}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="font-medium text-emerald-700">
                    Recyclabilité : {analysis.recyclabilityRate}%
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-600 group-hover:text-emerald-600">
                    Détails
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
