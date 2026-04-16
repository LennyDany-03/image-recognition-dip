// app/api/analyse/route.js
// POST /api/analyse
// Receives a base64 image from the client, calls Clarifai's API via
// visionClient.js, and returns structured analysis results.

import { analyzeImage } from "@/backend/visionClient"

export async function POST(request) {
  try {
    const body = await request.json()
    const { base64Image } = body

    if (!base64Image) {
      return Response.json(
        { error: "No image data provided." },
        { status: 400 }
      )
    }

    // Delegate to visionClient.js which calls all Clarifai models in parallel
    const results = await analyzeImage(base64Image)

    return Response.json(results)
  } catch (error) {
    console.error("[/api/analyse] Error:", error.message)
    return Response.json(
      { error: error.message || "Image analysis failed." },
      { status: 500 }
    )
  }
}
