import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  RotateCcw,
  ScanSearch,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { SAMPLE_PRESET_LIST } from '../utils/sampleImages'
import { analyzeWasteImage } from '../services/wasteApi'
import { useWaste } from '../context/WasteContext'
import { AnnotatedImageViewer } from '../components/analysis/AnnotatedImageViewer'
import {
  CategoryBadge,
  CriticalityBadge,
  RecyclableBadge,
} from '../components/ui/Badges'

export function AnalyzePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { addAnalysis } = useWaste()

  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [fileName, setFileName] = useState('')
  const [presetId, setPresetId] = useState(null)
  const [locationInput, setLocationInput] = useState('')

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusLabel, setStatusLabel] = useState('')
  const [error, setError] = useState('')

  const [result, setResult] = useState(null)
  const [selectedDetectionId, setSelectedDetectionId] = useState(null)

  const handleFileSelected = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Veuillez importer un fichier image valide (JPG, PNG, WEBP).')
      return
    }
    setError('')
    setResult(null)
    setPresetId(null)
    setFileName(file.name)

    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    handleFileSelected(file)
  }

  const handleSelectPreset = (preset) => {
    setError('')
    setResult(null)
    setPresetId(preset.id)
    setFileName(preset.title)
    setLocationInput(preset.location)
    setPreviewUrl(preset.imageUrl)
  }

  const handleReset = () => {
    setPreviewUrl(null)
    setFileName('')
    setPresetId(null)
    setLocationInput('')
    setResult(null)
    setSelectedDetectionId(null)
    setProgress(0)
    setStatusLabel('')
    setError('')
  }

  const handleRunAnalysis = async () => {
    if (!previewUrl || isAnalyzing) return
    setIsAnalyzing(true)
    setError('')
    setProgress(5)
    setStatusLabel('Initialisation du pipeline Smart Waste AI...')

    try {
      const analysis = await analyzeWasteImage(
        {
          imageUrl: previewUrl,
          fileName,
          presetId,
          location: locationInput.trim() || undefined,
        },
        (pct, label) => {
          setProgress(pct)
          setStatusLabel(label)
        },
      )
      setResult(analysis)
      addAnalysis(analysis)
      setSelectedDetectionId(analysis.detections[0]?.id || null)
    } catch (err) {
      setError(err.message || 'Une erreur est survenue pendant l’analyse.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Upload & Controls Section */}
      {!result && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Drag & Drop + Preview */}
          <div className="space-y-4 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Importer une image à analyser
                  </h2>
                  <p className="text-xs text-slate-500">
                    Glissez-déposez une photo terrain (JPG, PNG, WEBP) ou choisissez une scène d’exemple.
                  </p>
                </div>
                {previewUrl && !isAnalyzing && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Changer d’image
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />

              {!previewUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`group flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50/70'
                      : 'border-slate-300 bg-slate-50/60 hover:border-emerald-400 hover:bg-emerald-50/30'
                  }`}
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 transition-transform duration-200 group-hover:scale-105">
                    <UploadCloud className="h-7 w-7" />
                  </div>
                  <p className="font-display text-base font-bold text-slate-800">
                    Glissez-déposez votre image ici
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    ou cliquez pour parcourir vos fichiers (PNG, JPG, WEBP jusqu’à 15 Mo)
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-emerald-700 shadow-xs ring-1 ring-slate-200 transition group-hover:ring-emerald-300">
                    <ImagePlus className="h-4 w-4" />
                    Sélectionner une image
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Image Preview with optional scanning laser during analysis */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                    <img
                      src={previewUrl}
                      alt="Aperçu de l'image importée"
                      className={`h-full w-full object-cover transition duration-300 ${
                        isAnalyzing ? 'opacity-80' : ''
                      }`}
                    />

                    {isAnalyzing && (
                      <>
                        <div className="pointer-events-none absolute inset-0 bg-emerald-950/25" />
                        <div className="animate-scan-line pointer-events-none absolute right-0 left-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_16px_4px_rgba(52,211,153,0.7)]" />
                        <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/15 bg-slate-900/85 p-4 text-white backdrop-blur-md">
                          <div className="mb-2 flex items-center justify-between text-xs font-medium">
                            <span className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
                              {statusLabel}
                            </span>
                            <span className="font-bold text-emerald-300">{progress}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-300"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Metadata & Launch Button */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1">
                      <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={locationInput}
                        onChange={(e) => setLocationInput(e.target.value)}
                        disabled={isAnalyzing}
                        placeholder="Localisation / Zone (optionnel, ex: Quartier Nord)"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleRunAnalysis}
                      disabled={isAnalyzing}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Analyse en cours...
                        </>
                      ) : (
                        <>
                          <ScanSearch className="h-4 w-4" />
                          Analyser l’image
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Right: Quick Sample Presets */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Tester avec une scène d’exemple
                </h3>
              </div>
              <p className="mb-4 text-xs text-slate-500">
                Sélectionnez un scénario pré-calibré pour tester immédiatement la détection et les masques de segmentation.
              </p>

              <div className="space-y-3">
                {SAMPLE_PRESET_LIST.map((preset) => {
                  const isSelected = presetId === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={isAnalyzing}
                      onClick={() => handleSelectPreset(preset)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500/30'
                          : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50'
                      }`}
                    >
                      <img
                        src={preset.imageUrl}
                        alt={preset.title}
                        className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-800">
                          {preset.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                          {preset.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Annotated Output View once analysis completes */}
      {result && (
        <div className="space-y-6 animate-fade-up">
          {/* Success Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-emerald-950 sm:text-base">
                  Analyse terminée — {result.totalWasteCount} déchets détectés ({result.processingTimeMs} ms)
                </p>
                <p className="text-xs text-emerald-800/80">
                  {result.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Nouvelle image
              </button>
              <button
                type="button"
                onClick={() => navigate(`/results/${result.id}`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
              >
                Ouvrir le rapport complet
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Annotated Image + Interactive Detections Sidebar */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <AnnotatedImageViewer
                imageUrl={result.imageUrl}
                detections={result.detections}
                selectedId={selectedDetectionId}
                onSelectDetection={setSelectedDetectionId}
                title={result.title}
              />
            </div>

            <div className="space-y-4 lg:col-span-4">
              {/* Quick Metrics Card */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium uppercase text-slate-500">
                    Criticité globale
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">
                    {result.criticalityScore}
                    <span className="text-sm font-medium text-slate-400">/100</span>
                  </p>
                  <div className="mt-2">
                    <CriticalityBadge level={result.criticalityLevel} />
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-[11px] font-medium uppercase text-slate-500">
                    Recyclabilité
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-emerald-600">
                    {result.recyclabilityRate}%
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {result.recyclableCount}/{result.totalWasteCount} recyclables
                  </p>
                </div>
              </div>

              {/* Detections Inspector List */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <h3 className="mb-3 font-display text-sm font-bold text-slate-900">
                  Objets segmentés ({result.detections.length})
                </h3>
                <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                  {result.detections.map((det) => {
                    const isSelected = selectedDetectionId === det.id
                    return (
                      <button
                        key={det.id}
                        type="button"
                        onClick={() =>
                          setSelectedDetectionId(isSelected ? null : det.id)
                        }
                        className={`w-full rounded-xl border p-3 text-left transition ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500/20'
                            : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900">
                            {det.subcategory}
                          </p>
                          <span className="text-[11px] font-semibold text-emerald-700">
                            {det.confidence.toFixed(1)}% conf.
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <CategoryBadge categoryId={det.category} />
                          <RecyclableBadge recyclable={det.recyclable} />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                          <span>Score de dommage</span>
                          <span className="font-bold text-slate-800">
                            {det.damageScore}/100
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-emerald-500"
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
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
