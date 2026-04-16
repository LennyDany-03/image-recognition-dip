// backend/visionClient.js
// Calls Clarifai's REST API following the exact request structure from
// Clarifai's official code examples:
//   - PAT in the Authorization header
//   - user_app_id object inside the request body to target the right model scope
//   - 4 public community models called concurrently with Promise.all

const CLARIFAI_API = "https://api.clarifai.com/v2/models"

// ── Public Clarifai community models ──────────────────────────────────────
// All live under user_id: "clarifai" / app_id: "main"
const MODELS = {
  labels:  "general-image-recognition",   // concepts / tags
  objects: "general-image-detection",     // bounding-box object detection
  colors:  "color-recognition",           // dominant colour palette
  ocr:     "ocr-scene-english-paddleocr", // scene text / OCR
}

// The user_app_id scope that points to Clarifai's public model library
const CLARIFAI_SCOPE = { user_id: "clarifai", app_id: "main" }

/**
 * POST a base64 image to one Clarifai model and return the parsed JSON.
 * Mirrors the exact fetch structure from Clarifai's official JS examples.
 *
 * @param {string} modelId
 * @param {string} base64Image
 * @param {string} pat  - Personal Access Token
 */
async function callModel(modelId, base64Image, pat) {
  const requestOptions = {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: "Key " + pat,  // same header format as Clarifai's example
    },
    body: JSON.stringify({
      // user_app_id tells Clarifai which account/app scope to resolve the model in
      user_app_id: CLARIFAI_SCOPE,
      inputs: [
        {
          data: {
            image: { base64: base64Image },
          },
        },
      ],
    }),
  }

  const response = await fetch(
    `${CLARIFAI_API}/${modelId}/outputs`,
    requestOptions
  )

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(
      err?.status?.description || `Clarifai "${modelId}" HTTP ${response.status}`
    )
  }

  const json = await response.json()

  // Clarifai returns a status code inside the JSON even on HTTP 200
  if (json?.status?.code !== 10000) {
    throw new Error(
      `Clarifai "${modelId}": ${json?.status?.description ?? "Unknown error"}`
    )
  }

  return json
}

/**
 * Analyse a base64-encoded image using 4 Clarifai community models in parallel.
 *
 * @param {string} base64Image - Raw base64 string (no data-URI prefix).
 * @returns {Promise<{
 *   summary:      string,
 *   objects:      Array<{ name: string, confidence: number }>,
 *   labels:       Array<{ description: string, score: number }>,
 *   colors:       string[],
 *   detectedText: string,
 * }>}
 */
export async function analyzeImage(base64Image) {
  const pat = process.env.CLARIFAI_PAT

  if (!pat) {
    throw new Error("CLARIFAI_PAT is not set in .env")
  }

  // ── Fire all 4 models concurrently ────────────────────────────────────────
  // Objects and OCR are optional — a failure there won't crash the whole request
  const [labelsRes, objectsRes, colorsRes, ocrRes] = await Promise.all([
    callModel(MODELS.labels,  base64Image, pat),
    callModel(MODELS.objects, base64Image, pat).catch(() => null),
    callModel(MODELS.colors,  base64Image, pat).catch(() => null),
    callModel(MODELS.ocr,     base64Image, pat).catch(() => null),
  ])

  // ── Parse labels (concepts) ───────────────────────────────────────────────
  const labels = (labelsRes?.outputs?.[0]?.data?.concepts ?? []).map((c) => ({
    description: c.name,
    score: c.value,  // 0.0 – 1.0
  }))

  // ── Parse detected objects ────────────────────────────────────────────────
  // Each region can have multiple ranked concepts — we take the top one per region.
  // Also mirrors Clarifai's example: region.data.concepts.forEach(concept => ...)
  const objects = (objectsRes?.outputs?.[0]?.data?.regions ?? [])
    .map((region) => {
      const top = region.data?.concepts?.[0]
      return top ? { name: top.name, confidence: top.value } : null
    })
    .filter(Boolean)

  // ── Parse dominant colours ────────────────────────────────────────────────
  // color-recognition returns hex codes directly — no manual RGB math needed
  const colors = (colorsRes?.outputs?.[0]?.data?.colors ?? [])
    .sort((a, b) => b.value - a.value)     // sort by dominance score
    .slice(0, 6)
    .map((c) => c.w3c?.hex ?? c.raw_hex)   // prefer W3C nearest-named colour hex

  // ── Parse OCR text ────────────────────────────────────────────────────────
  // Mirrors: regions.forEach(region => { region.data.concepts.forEach(...) })
  const detectedText = (ocrRes?.outputs?.[0]?.data?.regions ?? [])
    .map((r) => r.data?.text?.raw?.trim())
    .filter(Boolean)
    .join("\n")

  // ── Build summary from top 3 labels ──────────────────────────────────────
  const topLabels = labels.slice(0, 3).map((l) => l.description)
  const summary =
    topLabels.length > 0
      ? `This image appears to show ${topLabels.join(", ")}.`
      : "No clear objects or labels were detected in this image."

  return { summary, objects, labels, colors, detectedText }
}
