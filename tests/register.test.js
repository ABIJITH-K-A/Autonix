const assert = require('node:assert/strict')
const test = require('node:test')
const register = require('../api/register')

function validParticipant(eventId) {
  return {
    name: 'Alex Kumar',
    college: 'Kongu Engineering College',
    department: 'Automobile Engineering',
    year: '2nd year',
    ...(eventId === 'autonix-2027' ? { rollNo: '23AU001' } : {}),
    email: eventId === 'autonix-2027' ? 'student@kongu.edu' : 'student@gmail.com',
    mobile: '9876543210',
  }
}

async function submitRegistration(eventId, participant) {
  let forwarded = false
  const previousFetch = global.fetch
  const previousUrl = process.env.GOOGLE_APPS_SCRIPT_URL
  const previousSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET
  process.env.GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/test/exec'
  process.env.GOOGLE_APPS_SCRIPT_SECRET = 'test-secret'
  global.fetch = async () => {
    forwarded = true
    return { ok: true, json: async () => ({ success: true }) }
  }

  const response = {
    statusCode: 200,
    body: null,
    setHeader() {},
    status(statusCode) {
      this.statusCode = statusCode
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
  const req = {
    method: 'POST',
    body: {
      eventId,
      competition: 'Paper Presentation',
      teamName: 'Team Test',
      teamSize: 3,
      ...(eventId === 'zakara-27'
        ? { paymentScreenshotLink: 'https://drive.google.com/file/d/test' }
        : {}),
      participants: [participant, validParticipant(eventId), validParticipant(eventId)],
    },
  }

  try {
    await register(req, response)
  } finally {
    global.fetch = previousFetch
    if (previousUrl === undefined) delete process.env.GOOGLE_APPS_SCRIPT_URL
    else process.env.GOOGLE_APPS_SCRIPT_URL = previousUrl
    if (previousSecret === undefined) delete process.env.GOOGLE_APPS_SCRIPT_SECRET
    else process.env.GOOGLE_APPS_SCRIPT_SECRET = previousSecret
  }

  return { ...response, forwarded }
}

test('accepts a valid Indian mobile with an optional +91 prefix', async () => {
  const participant = validParticipant('autonix-2027')
  participant.mobile = '+91 98765-43210'
  const result = await submitRegistration('autonix-2027', participant)

  assert.equal(result.statusCode, 200)
  assert.equal(result.body.success, true)
  assert.equal(result.forwarded, true)
})

test('rejects invalid Indian mobile numbers before forwarding', async () => {
  for (const mobile of ['1234567890', '5876543210', '----------']) {
    const participant = validParticipant('autonix-2027')
    participant.mobile = mobile
    const result = await submitRegistration('autonix-2027', participant)

    assert.equal(result.statusCode, 400, mobile)
    assert.equal(result.forwarded, false, mobile)
  }
})

test('rejects malformed email addresses before forwarding', async () => {
  for (const [eventId, email] of [
    ['autonix-2027', 'student@example..com'],
    ['autonix-2027', '..@kongu.edu'],
  ]) {
    const participant = validParticipant(eventId)
    participant.email = email
    const result = await submitRegistration(eventId, participant)

    assert.equal(result.statusCode, 400, email)
    assert.equal(result.forwarded, false, email)
  }
})

test('rejects Zhakara registrations while the event is closed', async () => {
  const participant = validParticipant('zakara-27')
  const result = await submitRegistration('zakara-27', participant)

  assert.equal(result.statusCode, 403)
  assert.deepEqual(result.body, {
    success: false,
    error: 'Registration for this event is currently closed.',
  })
  assert.equal(result.forwarded, false)
})

test('preserves the AUTONIX @kongu.edu email requirement', async () => {
  const participant = validParticipant('autonix-2027')
  participant.email = 'student@gmail.com'
  const result = await submitRegistration('autonix-2027', participant)

  assert.equal(result.statusCode, 400)
  assert.equal(result.forwarded, false)
})
