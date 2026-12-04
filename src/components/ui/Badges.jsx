import { CRITICALITY_LEVELS, WASTE_CATEGORIES } from '../../constants/wasteCategories'

export function CategoryBadge({ categoryId, size = 'sm' }) {
  const cat = WASTE_CATEGORIES[categoryId] || WASTE_CATEGORIES.plastique
  const padding = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${padding} ${cat.bgSoft} ${cat.textClass} ${cat.borderClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${cat.dotClass}`} />
      {cat.label}
    </span>
  )
}

export function CriticalityBadge({ level, score, showScore = false }) {
  const meta = CRITICALITY_LEVELS[level] || CRITICALITY_LEVELS.modere

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bgSoft} ${meta.textClass} ${meta.borderClass}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.color }}
      />
      {meta.label}
      {showScore && typeof score === 'number' && (
        <span className="opacity-80">({score}/100)</span>
      )}
    </span>
  )
}

export function RecyclableBadge({ recyclable }) {
  return recyclable ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Recyclable
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Non recyclable
    </span>
  )
}
