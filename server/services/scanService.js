import { scanWebsite } from '../scanners/securityScanner.js'

const SEVERITY_DEDUCTIONS = {
  critical: 30,
  high: 15,
  medium: 8,
  low: 3,
}

function countFindings(findings) {
  return findings.reduce(
    (counts, finding) => {
      if (finding.status === 'passed') {
        counts.passed += 1
        return counts
      }

      if (finding.severity === 'critical') {
        counts.critical += 1
      } else if (finding.severity === 'high') {
        counts.high += 1
      } else if (finding.severity === 'medium') {
        counts.medium += 1
      } else {
        counts.low += 1
      }

      return counts
    },
    {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      passed: 0,
    },
  )
}

function calculateScore(findings) {
  let score = 100

  for (const finding of findings) {
    if (finding.status === 'passed') {
      continue
    }

    score -= SEVERITY_DEDUCTIONS[finding.severity] ?? 0
  }

  return Math.max(0, Math.min(100, score))
}

function createSummary(counts, score) {
  if (counts.critical > 0) {
    return `The website has critical security weaknesses that should be addressed immediately. The current security score is ${score}%.`
  }

  if (counts.high > 0) {
    return `The website has important security weaknesses that should be prioritized. The current security score is ${score}%.`
  }

  if (counts.medium > 0 || counts.low > 0) {
    return `The website has a moderate security posture with several improvements recommended. The current security score is ${score}%.`
  }

  return `The website passed all currently supported passive security checks. The current security score is ${score}%.`
}

export async function performScan(targetUrl) {
  const scannerResult = await scanWebsite(targetUrl)

  const counts = countFindings(scannerResult.findings)
  const score = calculateScore(scannerResult.findings)

  return {
    url: scannerResult.requestedUrl,
    finalUrl: scannerResult.finalUrl,
    statusCode: scannerResult.statusCode,
    statusText: scannerResult.statusText,
    score,
    summary: {
      critical: counts.critical,
      high: counts.high,
      medium: counts.medium,
      low: counts.low,
      passed: counts.passed,
    },
    aiSummary: createSummary(counts, score),
    findings: scannerResult.findings,
  }
}