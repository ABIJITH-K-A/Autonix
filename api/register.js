const ZAKARA_SHEETS = {
  'paper presentation': 'paper presentation',
  'technical quiz': 'technical Quiz',
  'cad modelling': 'CAD Modelling',
  'identify the components': 'Identify the components',
  'mind to model': 'Mind to model',
  'visual quest': 'visual quest',
  'sign quest': 'sign Quest',
  'mechanic says': 'Mechanic Says',
}

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text && text.length <= maxLength ? text : null
}

function resolveEventAndSheet(eventId, competition) {
  if (eventId === 'autonix-2027') {
    return { event: 'AUTONIX 2027', sheetName: 'AUTONIX 2027' }
  }

  if (eventId === 'zakara-2t') {
    const sheetName = ZAKARA_SHEETS[competition.toLowerCase()]
    if (sheetName) return { event: 'ZAKARA 27', sheetName }
  }

  return null
}

function validateParticipant(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null

  const participant = {
    name: cleanText(value.name, 120),
    college: cleanText(value.college, 150),
    collegeId: cleanText(value.collegeId, 60),
    personalId: cleanText(value.personalId, 60),
    mobile: cleanText(value.mobile, 32),
  }

  if (
    !participant.name ||
    !participant.college ||
    !participant.collegeId ||
    !participant.personalId ||
    !participant.mobile ||
    !/^[+()\d.\-\s]{6,32}$/.test(participant.mobile)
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
  const destination = eventId && resolveEventAndSheet(eventId, competition)
  let registration

  if (eventId === 'autonix-2027') {
    const name = cleanText(body.name, 120)
    const email = cleanText(body.email, 254)
    const phone = cleanText(body.phone, 32)
    if (
      name &&
      email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      phone &&
      /^[+()\d.\-\s]{6,32}$/.test(phone)
    ) {
      registration = { name, email, phone }
    }
  } else if (eventId === 'zakara-2t') {
    const teamName = cleanText(body.teamName, 100)
    if (
      teamName &&
      (body.teamSize === 3 || body.teamSize === 4) &&
      Array.isArray(body.participants) &&
      body.participants.length === body.teamSize
    ) {
      const participants = body.participants.map(validateParticipant)
      if (participants.every(Boolean)) registration = { teamName, teamSize: body.teamSize, participants }
    }
  }

  if (
    !destination ||
    !registration ||
    competition.length > 100
  ) {
    return res.status(400).json({ success: false, error: 'Check the registration details and try again.' })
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

    return res.status(200).json({ success: true })
  } catch {
    return res.status(502).json({
      success: false,
      error: 'We could not save your registration. Please try again.',
    })
  }
}
