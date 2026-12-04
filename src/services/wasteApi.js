import { getCriticalityFromScore } from '../constants/wasteCategories'
import { INITIAL_MOCK_ANALYSES } from '../data/mockAnalyses'
import { SAMPLE_SCENES } from '../utils/sampleImages'

/**
 * Configuration API prête pour l'intégration future avec FastAPI.
 * Définir VITE_API_BASE_URL (ex: http://localhost:8000/api/v1) et VITE_USE_MOCK=false
 * pour basculer vers le backend réel sans modifier les composants UI.
 */
export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  useMock: import.meta.env.VITE_USE_MOCK !== 'false',
}

const ANALYSIS_STEPS = [
  { progress: 18, label: 'Prétraitement & normalisation de l’image...' },
  { progress: 44, label: 'Détection et segmentation des objets (Mask R-CNN)...' },
  { progress: 72, label: 'Classification des matériaux et sous-catégories...' },
  { progress: 91, label: 'Calcul des scores de dommage, criticité et recyclabilité...' },
  { progress: 100, label: 'Rapport d’analyse généré avec succès.' },
]

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function buildCustomDetections(seedStr) {
  const hash = Array.from(seedStr).reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const presets = [
    [
      {
        category: 'plastique',
        subcategory: 'Bouteille PET',
        confidence: 95.8,
        damageScore: 34,
        recyclable: true,
        bbox: { x: 14, y: 28, w: 22, h: 30 },
        maskPoints: '16,32 33,29 35,56 15,57',
      },
      {
        category: 'metal',
        subcategory: 'Canette aluminium',
        confidence: 92.4,
        damageScore: 46,
        recyclable: true,
        bbox: { x: 44, y: 42, w: 16, h: 26 },
        maskPoints: '45,44 59,43 58,67 45,66',
      },
      {
        category: 'papier_carton',
        subcategory: 'Carton ondulé',
        confidence: 89.7,
        damageScore: 52,
        recyclable: true,
        bbox: { x: 64, y: 24, w: 25, h: 34 },
        maskPoints: '65,28 87,25 88,56 66,57',
      },
      {
        category: 'organique',
        subcategory: 'Restes alimentaires',
        confidence: 86.2,
        damageScore: 48,
        recyclable: false,
        bbox: { x: 28, y: 68, w: 21, h: 20 },
        maskPoints: '30,72 47,69 48,86 29,87',
      },
    ],
    [
      {
        category: 'dangereux',
        subcategory: 'Pile alcaline usagée',
        confidence: 96.2,
        damageScore: 86,
        recyclable: false,
        bbox: { x: 20, y: 34, w: 20, h: 28 },
        maskPoints: '22,36 39,35 38,61 21,60',
      },
      {
        category: 'plastique',
        subcategory: 'Barquette alimentaire',
        confidence: 91.5,
        damageScore: 63,
        recyclable: false,
        bbox: { x: 48, y: 30, w: 24, h: 26 },
        maskPoints: '49,33 71,31 70,55 50,54',
      },
      {
        category: 'verre',
        subcategory: 'Bouteille en verre clair',
        confidence: 94.6,
        damageScore: 28,
        recyclable: true,
        bbox: { x: 68, y: 58, w: 18, h: 29 },
        maskPoints: '71,60 83,60 85,86 69,86',
      },
    ],
  ]

  const chosen = presets[hash % presets.length]
  return chosen.map((item, idx) => ({
    ...item,
    id: `det-custom-${Date.now()}-${idx}`,
    criticalityLevel: getCriticalityFromScore(item.damageScore),
  }))
}

/**
 * Lance une analyse d'image (simulée par défaut, ou POST /analyze vers FastAPI).
 */
export async function analyzeWasteImage({ imageUrl, fileName, presetId, location }, onProgress) {
  if (!API_CONFIG.useMock) {
    // Exemple d'appel prêt pour FastAPI :
    // const formData = new FormData()
    // formData.append('file', file)
    // const res = await fetch(`${API_CONFIG.baseUrl}/analyze`, { method: 'POST', body: formData })
    // return res.json()
    throw new Error('Backend FastAPI non connecté. Activez le mode simulation.')
  }

  for (const step of ANALYSIS_STEPS) {
    onProgress?.(step.progress, step.label)
    await delay(360)
  }

  // Si l'utilisateur a choisi une scène d'exemple, utiliser des détections alignées
  let detections
  let summary
  let title = fileName ? `Analyse — ${fileName.replace(/\.[^.]+$/, '')}` : 'Nouvelle analyse terrain'

  if (presetId === SAMPLE_SCENES.urbanStreet.id) {
    const base = INITIAL_MOCK_ANALYSES[0]
    detections = base.detections.map((d, i) => ({ ...d, id: `det-${Date.now()}-${i}` }))
    summary = base.summary
    title = SAMPLE_SCENES.urbanStreet.title
  } else if (presetId === SAMPLE_SCENES.hazardousSite.id) {
    const base = INITIAL_MOCK_ANALYSES[1]
    detections = base.detections.map((d, i) => ({ ...d, id: `det-${Date.now()}-${i}` }))
    summary = base.summary
    title = SAMPLE_SCENES.hazardousSite.title
  } else if (presetId === SAMPLE_SCENES.recyclingStation.id) {
    const base = INITIAL_MOCK_ANALYSES[2]
    detections = base.detections.map((d, i) => ({ ...d, id: `det-${Date.now()}-${i}` }))
    summary = base.summary
    title = SAMPLE_SCENES.recyclingStation.title
  } else {
    detections = buildCustomDetections(fileName || 'custom-upload')
    const hasHazardous = detections.some((d) => d.category === 'dangereux')
    summary = hasHazardous
      ? 'Déchets à risque détectés dans l’image importée. Une séparation immédiate des éléments dangereux est recommandée.'
      : 'Plusieurs flux valorisables identifiés. Le tri sélectif permettrait de recycler la majorité des éléments détectés.'
  }

  const totalWasteCount = detections.length
  const recyclableCount = detections.filter((d) => d.recyclable).length
  const nonRecyclableCount = totalWasteCount - recyclableCount
  const recyclabilityRate = totalWasteCount
    ? Math.round((recyclableCount / totalWasteCount) * 100)
    : 0
  const maxDamage = Math.max(...detections.map((d) => d.damageScore), 0)
  const avgDamage = Math.round(
    detections.reduce((sum, d) => sum + d.damageScore, 0) / Math.max(totalWasteCount, 1),
  )
  const criticalityScore = Math.min(100, Math.round(avgDamage * 0.55 + maxDamage * 0.45))
  const criticalityLevel = getCriticalityFromScore(criticalityScore)

  const idSuffix = String(Math.floor(1000 + Math.random() * 9000))

  return {
    id: `ANL-2026-${idSuffix}`,
    title,
    location: location || 'Import utilisateur · Analyse locale',
    date: new Date().toISOString(),
    imageUrl,
    processingTimeMs: 1350 + Math.floor(Math.random() * 400),
    modelPipeline: 'Mask R-CNN + ResNet18 + RF Criticité (Simulé)',
    totalWasteCount,
    criticalityScore,
    criticalityLevel,
    recyclabilityRate,
    recyclableCount,
    nonRecyclableCount,
    summary,
    detections,
  }
}

export function computeGlobalStats(analyses) {
  if (!analyses.length) {
    return {
      totalAnalyses: 0,
      totalDetections: 0,
      avgRecyclability: 0,
      avgCriticality: 0,
      hazardousCount: 0,
      categoryDistribution: [],
    }
  }

  let totalDetections = 0
  let totalRecyclable = 0
  let hazardousCount = 0
  const categoryCounts = {}

  for (const analysis of analyses) {
    totalDetections += analysis.totalWasteCount
    totalRecyclable += analysis.recyclableCount
    for (const det of analysis.detections) {
      categoryCounts[det.category] = (categoryCounts[det.category] || 0) + 1
      if (det.category === 'dangereux') hazardousCount += 1
    }
  }

  const avgRecyclability = totalDetections
    ? Math.round((totalRecyclable / totalDetections) * 100)
    : 0
  const avgCriticality = Math.round(
    analyses.reduce((sum, a) => sum + a.criticalityScore, 0) / analyses.length,
  )

  return {
    totalAnalyses: analyses.length,
    totalDetections,
    avgRecyclability,
    avgCriticality,
    hazardousCount,
    categoryCounts,
  }
}
