import { performScan } from '../services/scanService.js'

export async function createScan(req, res) {
  try {
    const { url } = req.body

    if (!url || typeof url !== 'string') {
      return res.status(400).json({
        error: 'A website URL is required.',
      })
    }

    const parsedUrl = new URL(url)

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        error: 'Only HTTP and HTTPS URLs are supported.',
      })
    }

    const result = await performScan(parsedUrl.href)

    return res.json(result)
  } catch (error) {
    console.error('Scan failed:', error)

    if (error.name === 'AbortError') {
      return res.status(504).json({
        error: 'The website took too long to respond.',
      })
    }

    return res.status(400).json({
      error: 'The website could not be scanned.',
    })
  }
}