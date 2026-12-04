import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Download,
  Filter,
  MapPin,
  PackageSearch,
  Recycle,
  ScanSearch,
  ShieldCheck,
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
import {
  CATEGORY_LIST,
  CRITICALITY_LEVELS,
  WASTE_CATEGORIES,
} from '../constants/wasteCategories'
import { useWaste } from '../context/WasteContext'
import { AnnotatedImageViewer } from '../components/analysis/AnnotatedImageViewer'
import {
  CategoryBadge,
  CriticalityBadge,
  RecyclableBadge,
} from '../components/ui/Badges'
import { StatCard } from '../components/ui/StatCard'
import { formatDateFr } from '../utils/formatters'

export function ResultsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { analyses, getAnalysisById, latestAnalysis } = useWaste()

  const analysis = id ? getAnalysisById(id) : latestAnalysis

  const [selectedDetectionId, setSelectedDetectionId] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [recyclableFilter, setRecyclableFilter] = useState('all')

  const filteredDetections = useMemo(() => {
    if (!analysis) return []
    return analysis.detections.filter((det) => {
      if (categoryFilter !== 'all' && det.category !== categoryFilter) return false
      if (recyclableFilter === 'recyclable' && !det.recyclable) return false
      if (recyclableFilter === 'non_recyclable' && det.recyclable) return false
      return true
    })
  }, [analysis, categoryFilter, recyclableFilter])

  const recyclabilityChartData = useMemo(() => {
    if (!analysis) return []
    return [
      { name: 'Recyclables', value: analysis.recyclableCount, color: '#10B981' },
      { name: 'Non recyclables', value: analysis.nonRecyclableCount, color: '#94A3B8' },
    ]
  }, [analysis])

  const damageChartData = useMemo(() => {
    if (!analysis) return []
    return analysis.detections.map((det) => ({
      id: det.id,
      name: det.subcategory.length > 16 ? `${det.subcategory.slice(0, 15)}…` : det.subcategory,
      fullName: det.subcategory,
      damageScore: det.damageScore,
      confidence: det.confidence,
      color: WASTE_CATEGORIES[det.category]?.color || '#059669',
    }))
  }, [analysis])

  const avgConfidence = useMemo(() => {
    if (!analysis?.detections.length) return 0
    const sum = analysis.detections.reduce((acc, d) => acc + d.confidence, 0)
    return (sum / analysis.detections.length).toFixed(1)
  }, [analysis])

  const handleExportJson = () => {
    if (!analysis) return
    const payload = { ...analysis, imageUrl: '[image-data-omitted-for-compact-export]' }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${analysis.id}-rapport-smart-waste.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <PackageSearch className="h-12 w-12 text-slate-300" />
        <h2 className="mt-4 font-display text-lg font-bold text-slate-800">
          Aucune analyse sélectionnée
        </h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          Lancez une nouvelle analyse ou sélectionnez un rapport existant depuis l’historique.
        </p>
        <button
          type="button"
          onClick={() => navigate('/analyze')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <ScanSearch className="h-4 w-4" />
          Analyser une image
        </button>
      </div>
    )
  }

  const critMeta = CRITICALITY_LEVELS[analysis.criticalityLevel] || CRITICALITY_LEVELS.modere

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Action Bar & Analysis Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Historique
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                {analysis.title}
              </h2>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                {analysis.id}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {analysis.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatDateFr(analysis.date)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={analysis.id}
            onChange={(e) => {
              setSelectedDetectionId(null)
              navigate(`/results/${e.target.value}`)
            }}
            aria-label="Changer d'analyse"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:bg-white focus:outline-none"
          >
            {analyses.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} — {a.title.slice(0, 34)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Download className="h-3.5 w-3.5" />
            Exporter JSON
          </button>
        </div>
      </div>

      {/* KPI Visual Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total déchets détectés"
          value={analysis.totalWasteCount}
          subtitle={`${analysis.recyclableCount} recyclables · ${analysis.nonRecyclableCount} non recyclables`}
          icon={PackageSearch}
          accent="emerald"
        />
        <StatCard
          title="Score de criticité"
          value={`${analysis.criticalityScore}/100`}
          subtitle={`Niveau : ${critMeta.label}`}
          icon={AlertTriangle}
          accent={analysis.criticalityScore >= 60 ? 'red' : 'amber'}
        />
        <StatCard
          title="Recyclabilité"
          value={`${analysis.recyclabilityRate}%`}
          subtitle="Part valorisable détectée"
          icon={Recycle}
          accent="sky"
        />
        <StatCard
          title="Confiance moyenne IA"
          value={`${avgConfidence}%`}
          subtitle={`Temps d’inférence : ${analysis.processingTimeMs} ms`}
          icon={ShieldCheck}
          accent="indigo"
        />
      </section>

      {/* Criticality Diagnostic Banner */}
      <section className={`rounded-2xl border p-4 sm:p-5 ${critMeta.bgSoft} ${critMeta.borderClass}`}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${critMeta.textClass}`}>
                Diagnostic de criticité
              </span>
              <CriticalityBadge
                level={analysis.criticalityLevel}
                score={analysis.criticalityScore}
                showScore
              />
            </div>
            <p className="text-sm font-medium text-slate-800">{analysis.summary}</p>
            <p className="text-xs text-slate-600">{critMeta.description}</p>
          </div>
          <div className="w-full shrink-0 sm:w-52">
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
              <span>0</span>
              <span>Indice : {analysis.criticalityScore}/100</span>
              <span>100</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-white/80 ring-1 ring-slate-200/70">
              <div
                className={`h-full rounded-full transition-all duration-500 ${critMeta.barClass}`}
                style={{ width: `${analysis.criticalityScore}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Annotated Image + Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AnnotatedImageViewer
            imageUrl={analysis.imageUrl}
            detections={analysis.detections}
            selectedId={selectedDetectionId}
            onSelectDetection={setSelectedDetectionId}
            title="Image annotée — Synchronisée avec le tableau"
          />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Recyclable vs Non-Recyclable Pie */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Répartition Recyclable vs Non recyclable
            </h3>
            <div className="mt-2 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="relative h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={recyclabilityChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={4}
                      strokeWidth={0}
                    >
                      {recyclabilityChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-xl font-extrabold text-emerald-600">
                    {analysis.recyclabilityRate}%
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {recyclabilityChartData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.value} objet{item.value > 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Damage Score per Detected Waste */}
          <div className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Score de dommage par déchet (0–100)
            </h3>
            <p className="mb-3 text-xs text-slate-500">
              Évaluation individuelle de la dégradation et du risque
            </p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={damageChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fill: '#334155', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val}/100`, 'Score de dommage']}
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  />
                  <Bar dataKey="damageScore" radius={[0, 6, 6, 0]} barSize={18}>
                    {damageChartData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Detections Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Inventaire détaillé des déchets détectés
            </h3>
            <p className="text-xs text-slate-500">
              Cliquez sur une ligne pour mettre en surbrillance l’objet dans l’image annotée
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              Filtres :
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Toutes catégories</option>
              {CATEGORY_LIST.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <select
              value={recyclableFilter}
              onChange={(e) => setRecyclableFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Recyclabilité : Tous</option>
              <option value="recyclable">Recyclables uniquement</option>
              <option value="non_recyclable">Non recyclables uniquement</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Catégorie</th>
                <th className="px-5 py-3.5">Sous-catégorie</th>
                <th className="px-5 py-3.5">Confiance</th>
                <th className="px-5 py-3.5">Score de dommage</th>
                <th className="px-5 py-3.5">Criticité</th>
                <th className="px-5 py-3.5">Recyclabilité</th>
                <th className="px-5 py-3.5">Filière conseillée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDetections.map((det) => {
                const isSelected = selectedDetectionId === det.id
                const cat = WASTE_CATEGORIES[det.category]
                return (
                  <tr
                    key={det.id}
                    onClick={() =>
                      setSelectedDetectionId(isSelected ? null : det.id)
                    }
                    className={`cursor-pointer transition ${
                      isSelected
                        ? 'bg-emerald-50/70'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <CategoryBadge categoryId={det.category} />
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {det.subcategory}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-semibold text-emerald-700">
                        {det.confidence.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${det.damageScore}%`,
                              backgroundColor:
                                det.damageScore >= 80
                                  ? '#EF4444'
                                  : det.damageScore >= 60
                                    ? '#F97316'
                                    : det.damageScore >= 30
                                      ? '#F59E0B'
                                      : '#10B981',
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-800">
                          {det.damageScore}/100
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <CriticalityBadge level={det.criticalityLevel} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <RecyclableBadge recyclable={det.recyclable} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {cat?.recyclingBin || '—'}
                    </td>
                  </tr>
                )
              })}
              {filteredDetections.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-xs text-slate-500"
                  >
                    Aucun déchet ne correspond aux filtres sélectionnés.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
