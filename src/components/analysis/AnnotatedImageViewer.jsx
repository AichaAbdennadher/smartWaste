import { useMemo, useState } from 'react'
import { Eye, Layers, SquareDashed, Tag } from 'lucide-react'
import { WASTE_CATEGORIES } from '../../constants/wasteCategories'

export function AnnotatedImageViewer({
  imageUrl,
  detections = [],
  selectedId = null,
  onSelectDetection,
  title,
  compact = false,
}) {
  const [showBoxes, setShowBoxes] = useState(true)
  const [showMasks, setShowMasks] = useState(true)
  const [showLabels, setShowLabels] = useState(true)
  const [hoveredId, setHoveredId] = useState(null)

  const activeId = hoveredId || selectedId

  const detectedCategories = useMemo(() => {
    const map = {}
    for (const d of detections) {
      map[d.category] = (map[d.category] || 0) + 1
    }
    return Object.entries(map).map(([categoryId, count]) => ({
      ...WASTE_CATEGORIES[categoryId],
      count,
    }))
  }, [detections])

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-emerald-600" />
          <span className="text-sm font-semibold text-slate-800">
            {title || 'Visualisation annotée (Détection & Segmentation)'}
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            {detections.length} objet{detections.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowBoxes((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showBoxes
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <SquareDashed className="h-3.5 w-3.5" />
            Bounding Boxes
          </button>
          <button
            type="button"
            onClick={() => setShowMasks((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showMasks
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Masques
          </button>
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              showLabels
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            Étiquettes
          </button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="relative bg-slate-900">
        <div
          className={`relative mx-auto w-full overflow-hidden ${
            compact ? 'aspect-[16/10]' : 'aspect-[16/10] max-h-[480px]'
          }`}
        >
          <img
            src={imageUrl}
            alt={title || 'Image analysée'}
            className="h-full w-full object-cover select-none"
          />

          {/* SVG Segmentation Masks + Bounding Boxes */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {detections.map((det) => {
              const cat = WASTE_CATEGORIES[det.category] || WASTE_CATEGORIES.plastique
              const isHighlighted = activeId === det.id
              const isDimmed = activeId && !isHighlighted

              return (
                <g
                  key={det.id}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onMouseEnter={() => setHoveredId(det.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectDetection?.(det.id === selectedId ? null : det.id)}
                >
                  {/* Segmentation Mask Polygon */}
                  {showMasks && det.maskPoints && (
                    <polygon
                      points={det.maskPoints}
                      fill={cat.color}
                      fillOpacity={isHighlighted ? 0.42 : 0.26}
                      stroke={cat.color}
                      strokeWidth={isHighlighted ? 0.55 : 0.35}
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Bounding Box */}
                  {showBoxes && det.bbox && (
                    <rect
                      x={det.bbox.x}
                      y={det.bbox.y}
                      width={det.bbox.w}
                      height={det.bbox.h}
                      rx="0.8"
                      fill="transparent"
                      stroke={cat.color}
                      strokeWidth={isHighlighted ? 0.75 : 0.5}
                      strokeDasharray={isHighlighted ? 'none' : '1.4 0.8'}
                    />
                  )}
                </g>
              )
            })}
          </svg>

          {/* Crisp HTML Labels Overlay (prevents text distortion across aspect ratios) */}
          {showLabels &&
            detections.map((det) => {
              const cat = WASTE_CATEGORIES[det.category] || WASTE_CATEGORIES.plastique
              const isHighlighted = activeId === det.id
              const isDimmed = activeId && !isHighlighted

              return (
                <button
                  key={`lbl-${det.id}`}
                  type="button"
                  onMouseEnter={() => setHoveredId(det.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectDetection?.(det.id === selectedId ? null : det.id)}
                  style={{
                    left: `${Math.min(Math.max(det.bbox.x, 1), 76)}%`,
                    top: `${Math.max(det.bbox.y - 5.5, 1.5)}%`,
                    backgroundColor: cat.color,
                    opacity: isDimmed ? 0.45 : 1,
                  }}
                  className={`absolute z-10 flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm transition-all ${
                    isHighlighted ? 'scale-105 ring-2 ring-white' : ''
                  }`}
                >
                  <span className="max-w-[120px] truncate">{det.subcategory}</span>
                  <span className="rounded bg-black/20 px-1 text-[10px]">
                    {Math.round(det.confidence)}%
                  </span>
                </button>
              )
            })}
        </div>
      </div>

      {/* Legend */}
      {detectedCategories.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Légende :</span>
            {detectedCategories.map((cat) => (
              <span
                key={cat.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cat.bgSoft} ${cat.textClass} ${cat.borderClass}`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.label}
                <span className="ml-0.5 font-bold">×{cat.count}</span>
              </span>
            ))}
          </div>
          <span className="text-[11px] text-slate-400">
            Cliquez sur une détection pour inspecter ses détails
          </span>
        </div>
      )}
    </div>
  )
}
