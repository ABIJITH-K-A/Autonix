const { timingSafeEqual } = require('node:crypto')

const EVENT_DESTINATIONS = {
  'zakara-27': {
    event: 'ZHAKARA 27',
    registrationOpen: false,
    competitions: {
      'paper presentation': 'technical',
      'technical quiz': 'technical',
      'cad modelling': 'technical',
      'identify the components': 'technical',
      'mind to model': 'non-technical',
      'visual quest': 'non-technical',
      'sign quest': 'non-technical',
      'mechanic says': 'non-technical',
    },
  },
  'autonix-2027': {
    event: 'AUTONIX 2027',
    registrationOpen: true,
    competitions: {
      'paper presentation': 'technical',
      'technical quiz': 'technical',
      'cad modelling': 'technical',
      'identify the components': 'technical',
      'robo rush': 'non-technical',
      'sound of speed': 'non-technical',
      'car modification and auction': 'non-technical',
      'guess the beast': 'non-technical',
    },
  },
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text && text.length <= maxLength ? text : null
}

function cleanHttpsUrl(value, maxLength) {
  const text = cleanText(value, maxLength)
  if (!text) return null
  try {
    return new URL(text).protocol === 'https:' ? text : null
  } catch {
    return null
  }
}

function getGoogleDriveFileId(value) {
  const text = cleanHttpsUrl(value, 2048)
  if (!text) return null

  try {
    const url = new URL(text)
    if (url.hostname !== 'drive.google.com') return null

    const filePathMatch = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})\/(?:view|edit)?\/?$/)
    const queryFileId = url.pathname === '/open' || url.pathname === '/uc'
      ? url.searchParams.get('id')
      : null
    const fileId = filePathMatch?.[1] || queryFileId
    return fileId && /^[A-Za-z0-9_-]{10,}$/.test(fileId) ? fileId : null
  } catch {
    return null
  }
}

async function verifyGoogleDriveFile(fileId) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(
      `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`,
      {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        signal: controller.signal,
      },
    )
    const contentType = response.headers?.get?.('content-type') || ''
    const isAvailableFile = response.ok && !contentType.toLowerCase().includes('text/html')
    await response.body?.cancel()
    return isAvailableFile
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function isValidEmail(value, eventId) {
  if (typeof value !== 'string' || value.length > 254) return false

  const separator = value.lastIndexOf('@')
  if (separator <= 0 || separator !== value.indexOf('@')) return false
  const local = value.slice(0, separator)
  const domain = value.slice(separator + 1)
  if (
    local.length > 64 ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local)
  ) {
    return false
  }

  const labels = domain.split('.')
  if (
    labels.length < 2 ||
    labels[labels.length - 1].length < 2 ||
    labels.some((label) => (
      label.length > 63 ||
      !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label)
    ))
  ) {
    return false
  }

  return eventId !== 'autonix-2027' || domain.toLowerCase() === 'kongu.edu'
}

function isValidIndianMobile(value) {
  if (typeof value !== 'string') return false
  const compact = value.replace(/[ -]/g, '')
  return /^(?:\+91)?[6-9]\d{9}$/.test(compact)
}

function resolveEventAndSheet(eventId, competition) {
  const event = EVENT_DESTINATIONS[eventId]
  if (!event || !event.competitions[competition.toLowerCase()]) return null
  return { event: event.event }
}

function isValidZakaraPassword(value) {
  const expected = process.env.ZHAKARA_REGISTRATION_PASSWORD
  if (typeof value !== 'string' || !expected || value.length > 128) return false

  const suppliedBuffer = Buffer.from(value)
  const expectedBuffer = Buffer.from(expected)
  return suppliedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(suppliedBuffer, expectedBuffer)
}

function validateParticipant(value, eventId) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null

  const participant = {
    name: cleanText(value.name, 120),
    college: cleanText(value.college, 150),
    department: cleanText(value.department, 120),
    year: cleanText(value.year, 40),
    ...(eventId === 'autonix-2027' ? { rollNo: cleanText(value.rollNo, 60) } : {}),
    email: cleanText(value.email, 254),
    mobile: cleanText(value.mobile, 32),
  }
  const validEmail = isValidEmail(participant.email, eventId)

  if (
    !participant.name ||
    !participant.college ||
    !participant.department ||
    !participant.year ||
    (eventId === 'autonix-2027' && !participant.rollNo) ||
    !validEmail ||
    !isValidIndianMobile(participant.mobile)
  ) {
    return null
  }

  return participant
}

module.exports = async function handler(req, res) {
  res.setHeader('Allow', 'POST')
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed.' })
  }

  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ success: false, error: 'Invalid registration details.' })
  }

  const eventId = cleanText(body.eventId, 40)
  const competition = typeof body.competition === 'string' ? body.competition.trim() : ''
  if (eventId && EVENT_DESTINATIONS[eventId]?.registrationOpen === false) {
    if (!process.env.ZHAKARA_REGISTRATION_PASSWORD) {
      return res.status(503).json({
        success: false,
        error: 'Developer access is not configured.',
      })
    }

    if (body.action === 'unlock') {
      if (!isValidZakaraPassword(body.registrationPassword)) {
        return res.status(403).json({ success: false, error: 'The developer password is incorrect.' })
      }
      return res.status(200).json({ success: true })
    }

    if (!isValidZakaraPassword(body.registrationPassword)) {
      return res.status(403).json({
        success: false,
        error: 'Registration for this event requires developer access.',
      })
    }
  }
  const destination = eventId && resolveEventAndSheet(eventId, competition)
  let registration

  if (eventId === 'zakara-27' && !getGoogleDriveFileId(body.paymentScreenshotLink)) {
    return res.status(400).json({
      success: false,
      error: 'Enter a valid Google Drive file link for the payment screenshot.',
    })
  }

  if (eventId === 'autonix-2027' || eventId === 'zakara-27') {
    const teamName = cleanText(body.teamName, 100)
    const expectedTeamSizes = [3, 4]
    const paymentScreenshotFileId = eventId === 'zakara-27'
      ? getGoogleDriveFileId(body.paymentScreenshotLink)
      : null
    if (
      teamName &&
      expectedTeamSizes.includes(body.teamSize) &&
      (eventId === 'autonix-2027' || paymentScreenshotFileId) &&
      Array.isArray(body.participants) &&
      body.participants.length === body.teamSize
    ) {
      const participants = body.participants.map((participant) => validateParticipant(participant, eventId))
      if (participants.every(Boolean)) {
        registration = { teamName, teamSize: body.teamSize, participants }
        if (paymentScreenshotFileId) registration.paymentScreenshotLink = cleanHttpsUrl(body.paymentScreenshotLink, 2048)
      }
    }
  }

  if (
    !destination ||
    !registration ||
    competition.length > 100
  ) {
    return res.status(400).json({ success: false, error: 'Check the registration details and try again.' })
  }

  if (eventId === 'zakara-27') {
    const fileId = getGoogleDriveFileId(body.paymentScreenshotLink)
    const driveFileAvailable = await verifyGoogleDriveFile(fileId)
    if (driveFileAvailable === false) {
      return res.status(400).json({
        success: false,
        error: 'The payment screenshot link is not accessible. Check the Drive link and set sharing to “Anyone with the link”, then try again.',
      })
    }
    if (driveFileAvailable === null) {
      return res.status(503).json({
        success: false,
        error: 'We could not verify the payment screenshot link right now. Please try again in a moment.',
      })
    }
  }

  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET
  if (!scriptUrl || !secret) {
    return res.status(503).json({
      success: false,
      error: 'Registration is temporarily unavailable. Please try again later.',
    })
  }

  let url
  try {
    url = new URL(scriptUrl)
  } catch {
    return res.status(503).json({
      success: false,
      error: 'Registration is temporarily unavailable. Please try again later.',
    })
  }

  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com') {
    return res.status(503).json({
      success: false,
      error: 'Registration is temporarily unavailable. Please try again later.',
    })
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        event: destination.event,
        eventId,
        competition,
        ...registration,
      }),
    })
    const result = await response.json().catch(() => null)

    if (!response.ok || result?.success !== true) {
      return res.status(502).json({
        success: false,
        error: 'We could not save your registration. Please try again.',
      })
    }

    const confirmationEmailsSent = Number.isInteger(result.confirmationEmailsSent) &&
      result.confirmationEmailsSent >= 0
      ? result.confirmationEmailsSent
      : null
    const confirmationEmailsFailed = Number.isInteger(result.confirmationEmailsFailed) &&
      result.confirmationEmailsFailed >= 0
      ? result.confirmationEmailsFailed
      : null

    return res.status(200).json({
      success: true,
      message: 'Registration completed.',
      confirmationEmailsSent: confirmationEmailsSent ?? 0,
      confirmationEmailsFailed: confirmationEmailsFailed ?? 0,
      emailResults: Array.isArray(result.emailResults) ? result.emailResults : [],
    })
  } catch {
    return res.status(502).json({
      success: false,
      error: 'We could not save your registration. Please try again.',
    })
  }
}
