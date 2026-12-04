import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  MapPin,
  PackageSearch,
  RotateCcw,
  ScanSearch,
  Search,
  Trash2,
} from 'lucide-react'
import { CRITICALITY_LEVELS } from '../constants/wasteCategories'
import { useWaste } from '../context/WasteContext'
import { CriticalityBadge } from '../components/ui/Badges'
import { formatDateFr } from '../utils/formatters'

export function HistoryPage() {
  const navigate = useNavigate()
  const { analyses, deleteAnalysis, resetMockData } = useWaste()

  const [query, setQuery] = useState('')
  const [criticalityFilter, setCriticalityFilter] = useState('all')

  const filteredAnalyses = useMemo(() => {
    const q = query.trim().toLowerCase()
    return analyses.filter((item) => {
      if (criticalityFilter !== 'all' && item.criticalityLevel !== criticalityFilter) {
        return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      )
    })
  }, [analyses, query, criticalityFilter])

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Filters Toolbar */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par titre, lieu ou identifiant (ex: ANL-2026)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCriticalityFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              criticalityFilter === 'all'
                ? 'bg-emerald-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tous ({analyses.length})
          </button>
          {Object.values(CRITICALITY_LEVELS).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setCriticalityFilter(lvl.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                criticalityFilter === lvl.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lvl.label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetMockData}
            title="Réinitialiser les données de démonstration"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        </div>
      </section>

      {/* History List */}
      {filteredAnalyses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <PackageSearch className="h-12 w-12 text-slate-300" />
          <h3 className="mt-4 font-display text-base font-bold text-slate-800">
            Aucune analyse trouvée
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Essayez un autre filtre ou lancez une nouvelle analyse d’image.
          </p>
          <button
            type="button"
            onClick={() => navigate('/analyze')}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ScanSearch className="h-4 w-4" />
            Nouvelle analyse
          </button>
        </div>
      ) : (
        <section className="space-y-4">
          {filteredAnalyses.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all hover:border-emerald-300 hover:shadow-md md:flex-row"
            >
              {/* Thumbnail */}
              <div
                onClick={() => navigate(`/results/${item.id}`)}
                className="relative h-48 w-full shrink-0 cursor-pointer overflow-hidden bg-slate-100 md:h-auto md:w-64"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-slate-900/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-xs">
                  {item.id}
                </span>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3
                        onClick={() => navigate(`/results/${item.id}`)}
                        className="cursor-pointer font-display text-base font-bold text-slate-900 transition group-hover:text-emerald-700"
                      >
                        {item.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatDateFr(item.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {item.location}
                        </span>
                      </div>
                    </div>
                    <CriticalityBadge
                      level={item.criticalityLevel}
                      score={item.criticalityScore}
                      showScore
                    />
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>

                {/* Metrics & Actions Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">Déchets détectés : </span>
                      <span className="font-bold text-slate-900">
                        {item.totalWasteCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Recyclabilité : </span>
                      <span className="font-bold text-emerald-700">
                        {item.recyclabilityRate}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Criticité : </span>
                      <span className="font-bold text-slate-900">
                        {item.criticalityScore}/100
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => deleteAnalysis(item.id)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Supprimer ${item.title}`}
                      title="Supprimer cette analyse"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/results/${item.id}`)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      Consulter les détails
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
