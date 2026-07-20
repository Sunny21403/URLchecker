const REQUIRED_SECURITY_HEADERS = [
  {
    name: 'content-security-policy',
    title: 'Content Security Policy',
    severity: 'high',
    description:
      'The website should define a Content-Security-Policy header to reduce the risk of cross-site scripting and unsafe resource loading.',
  },
  {
    name: 'strict-transport-security',
    title: 'HTTP Strict Transport Security',
    severity: 'medium',
    description:
      'The website should use Strict-Transport-Security to tell browsers to connect using HTTPS only.',
  },
  {
    name: 'x-content-type-options',
    title: 'X-Content-Type-Options',
    severity: 'medium',
    description:
      'The website should use X-Content-Type-Options: nosniff to prevent browsers from guessing content types.',
  },
  {
    name: 'x-frame-options',
    title: 'X-Frame-Options',
    severity: 'medium',
    description:
      'The website should restrict framing to reduce the risk of clickjacking.',
  },
  {
    name: 'referrer-policy',
    title: 'Referrer Policy',
    severity: 'low',
    description:
      'The website should define a Referrer-Policy header to control how much referrer information is shared.',
  },
  {
    name: 'permissions-policy',
    title: 'Permissions Policy',
    severity: 'low',
    description:
      'The website should define a Permissions-Policy header to restrict browser features such as camera, microphone, and geolocation.',
  },
]

function createFinding({
  title,
  severity,
  category,
  status,
  description,
  evidence,
  recommendation,
}) {
  return {
    title,
    severity,
    category,
    status,
    description,
    evidence,
    recommendation,
  }
}

function checkHttps(url) {
  const usesHttps = url.protocol === 'https:'

  if (usesHttps) {
    return createFinding({
      title: 'HTTPS Enabled',
      severity: 'passed',
      category: 'Transport Security',
      status: 'passed',
      description: 'The website is using HTTPS.',
      evidence: url.href,
      recommendation: 'Continue enforcing HTTPS for all website traffic.',
    })
  }

  return createFinding({
    title: 'HTTPS Not Enabled',
    severity: 'critical',
    category: 'Transport Security',
    status: 'failed',
    description:
      'The website is using an unencrypted HTTP connection. Information sent between the browser and the website may be exposed.',
    evidence: url.href,
    recommendation:
      'Install a valid TLS certificate and redirect all HTTP traffic to HTTPS.',
  })
}

function checkSecurityHeaders(headers) {
  return REQUIRED_SECURITY_HEADERS.map((headerCheck) => {
    const headerValue = headers.get(headerCheck.name)

    if (headerValue) {
      return createFinding({
        title: `${headerCheck.title} Present`,
        severity: 'passed',
        category: 'Security Headers',
        status: 'passed',
        description: `${headerCheck.title} is configured.`,
        evidence: headerValue,
        recommendation: 'Review the configured value regularly.',
      })
    }

    return createFinding({
      title: `${headerCheck.title} Missing`,
      severity: headerCheck.severity,
      category: 'Security Headers',
      status: 'failed',
      description: headerCheck.description,
      evidence: `Response header "${headerCheck.name}" was not found.`,
      recommendation: `Add the ${headerCheck.title} response header with an appropriate value.`,
    })
  })
}

function checkInformationExposure(headers) {
  const findings = []

  const serverHeader = headers.get('server')
  const poweredByHeader = headers.get('x-powered-by')

  if (serverHeader) {
    findings.push(
      createFinding({
        title: 'Server Information Exposed',
        severity: 'low',
        category: 'Information Exposure',
        status: 'failed',
        description:
          'The response exposes information about the web server. This may help attackers identify the technologies being used.',
        evidence: `Server: ${serverHeader}`,
        recommendation:
          'Remove or reduce the detail provided by the Server response header.',
      }),
    )
  } else {
    findings.push(
      createFinding({
        title: 'Server Information Hidden',
        severity: 'passed',
        category: 'Information Exposure',
        status: 'passed',
        description: 'The response does not expose a Server header.',
        evidence: 'Server header not present.',
        recommendation: 'Continue limiting unnecessary server information.',
      }),
    )
  }

  if (poweredByHeader) {
    findings.push(
      createFinding({
        title: 'Technology Information Exposed',
        severity: 'low',
        category: 'Information Exposure',
        status: 'failed',
        description:
          'The X-Powered-By header exposes information about the application technology.',
        evidence: `X-Powered-By: ${poweredByHeader}`,
        recommendation: 'Disable or remove the X-Powered-By header.',
      }),
    )
  } else {
    findings.push(
      createFinding({
        title: 'Application Technology Hidden',
        severity: 'passed',
        category: 'Information Exposure',
        status: 'passed',
        description: 'The response does not expose an X-Powered-By header.',
        evidence: 'X-Powered-By header not present.',
        recommendation:
          'Continue preventing unnecessary technology information exposure.',
      }),
    )
  }

  return findings
}

function checkCookies(headers) {
  const setCookie =
    typeof headers.getSetCookie === 'function'
      ? headers.getSetCookie()
      : headers.get('set-cookie')
        ? [headers.get('set-cookie')]
        : []

  if (setCookie.length === 0) {
    return [
      createFinding({
        title: 'No Cookies Detected',
        severity: 'passed',
        category: 'Cookie Security',
        status: 'passed',
        description: 'The scanned response did not set any cookies.',
        evidence: 'No Set-Cookie response header was detected.',
        recommendation:
          'Review cookie security whenever authentication or session cookies are added.',
      }),
    ]
  }

  const findings = []

  for (const cookie of setCookie) {
    const cookieName = cookie.split('=')[0]?.trim() || 'Unknown cookie'
    const lowerCookie = cookie.toLowerCase()

    if (lowerCookie.includes('secure')) {
      findings.push(
        createFinding({
          title: `${cookieName} Uses Secure`,
          severity: 'passed',
          category: 'Cookie Security',
          status: 'passed',
          description:
            'This cookie uses the Secure attribute and should only be sent over HTTPS.',
          evidence: cookie,
          recommendation: 'Continue using the Secure attribute.',
        }),
      )
    } else {
      findings.push(
        createFinding({
          title: `${cookieName} Missing Secure`,
          severity: 'high',
          category: 'Cookie Security',
          status: 'failed',
          description:
            'This cookie does not use the Secure attribute and may be transmitted over an unencrypted connection.',
          evidence: cookie,
          recommendation: 'Add the Secure attribute to this cookie.',
        }),
      )
    }

    if (lowerCookie.includes('httponly')) {
      findings.push(
        createFinding({
          title: `${cookieName} Uses HttpOnly`,
          severity: 'passed',
          category: 'Cookie Security',
          status: 'passed',
          description:
            'This cookie uses the HttpOnly attribute, which limits JavaScript access.',
          evidence: cookie,
          recommendation: 'Continue using the HttpOnly attribute.',
        }),
      )
    } else {
      findings.push(
        createFinding({
          title: `${cookieName} Missing HttpOnly`,
          severity: 'medium',
          category: 'Cookie Security',
          status: 'failed',
          description:
            'This cookie can potentially be accessed by client-side JavaScript.',
          evidence: cookie,
          recommendation:
            'Add the HttpOnly attribute when the cookie does not need JavaScript access.',
        }),
      )
    }

    if (lowerCookie.includes('samesite')) {
      findings.push(
        createFinding({
          title: `${cookieName} Uses SameSite`,
          severity: 'passed',
          category: 'Cookie Security',
          status: 'passed',
          description:
            'This cookie defines a SameSite policy to help reduce cross-site request risks.',
          evidence: cookie,
          recommendation: 'Continue using an appropriate SameSite policy.',
        }),
      )
    } else {
      findings.push(
        createFinding({
          title: `${cookieName} Missing SameSite`,
          severity: 'medium',
          category: 'Cookie Security',
          status: 'failed',
          description:
            'This cookie does not define a SameSite policy.',
          evidence: cookie,
          recommendation:
            'Add SameSite=Lax or SameSite=Strict where appropriate.',
        }),
      )
    }
  }

  return findings
}

export async function scanWebsite(targetUrl) {
  const parsedUrl = new URL(targetUrl)

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(parsedUrl, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'SecureScope-Passive-Scanner/1.0',
      },
    })

    const findings = [
      checkHttps(parsedUrl),
      ...checkSecurityHeaders(response.headers),
      ...checkInformationExposure(response.headers),
      ...checkCookies(response.headers),
    ]

    return {
      requestedUrl: parsedUrl.href,
      finalUrl: response.url,
      statusCode: response.status,
      statusText: response.statusText,
      findings,
    }
  } finally {
    clearTimeout(timeout)
  }
}