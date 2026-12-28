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

async function submitRegistration(eventId, participant, options = {}) {
  let forwarded = false
  const previousFetch = global.fetch
  const previousUrl = process.env.GOOGLE_APPS_SCRIPT_URL
  const previousSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET
  const previousRegistrationPassword = process.env.ZHAKARA_REGISTRATION_PASSWORD
  process.env.GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/test/exec'
  process.env.GOOGLE_APPS_SCRIPT_SECRET = 'test-secret'
  if (options.configuredPassword === undefined) delete process.env.ZHAKARA_REGISTRATION_PASSWORD
  else process.env.ZHAKARA_REGISTRATION_PASSWORD = options.configuredPassword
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
      ...(options.action ? { action: options.action } : {}),
      ...(options.registrationPassword !== undefined
        ? { registrationPassword: options.registrationPassword }
        : {}),
      competition: 'Paper Presentation',
      teamName: 'Team Test',
      teamSize: 3,
      ...(eventId === 'zakara-27'
        ? { paymentScreenshotLink: 'https://drive.google.com/file/d/testfileid123456/view' }
        : {}),
      participants: [participant || validParticipant(eventId), validParticipant(eventId), validParticipant(eventId)],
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
    if (previousRegistrationPassword === undefined) delete process.env.ZHAKARA_REGISTRATION_PASSWORD
    else process.env.ZHAKARA_REGISTRATION_PASSWORD = previousRegistrationPassword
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

test('fails closed when the Zhakara developer password is not configured', async () => {
  const result = await submitRegistration('zakara-27', null, { action: 'unlock' })

  assert.equal(result.statusCode, 503)
  assert.deepEqual(result.body, {
    success: false,
    error: 'Developer access is not configured.',
  })
  assert.equal(result.forwarded, false)
})

test('rejects an incorrect Zhakara developer password', async () => {
  const result = await submitRegistration('zakara-27', null, {
    action: 'unlock',
    registrationPassword: 'incorrect',
    configuredPassword: 'test-developer-password',
  })

  assert.equal(result.statusCode, 403)
  assert.deepEqual(result.body, {
    success: false,
    error: 'The developer password is incorrect.',
  })
  assert.equal(result.forwarded, false)
})

test('allows Zhakara registration access with the configured developer password', async () => {
  const unlockResult = await submitRegistration('zakara-27', null, {
    action: 'unlock',
    registrationPassword: 'test-developer-password',
    configuredPassword: 'test-developer-password',
  })
  assert.equal(unlockResult.statusCode, 200)
  assert.deepEqual(unlockResult.body, { success: true })

  const registrationResult = await submitRegistration(
    'zakara-27',
    validParticipant('zakara-27'),
    {
      registrationPassword: 'test-developer-password',
      configuredPassword: 'test-developer-password',
    },
  )
  assert.equal(registrationResult.statusCode, 200)
  assert.equal(registrationResult.body.success, true)
  assert.equal(registrationResult.forwarded, true)
})

test('rejects Zhakara registration submissions without developer access', async () => {
  const participant = validParticipant('zakara-27')
  const result = await submitRegistration('zakara-27', participant, {
    configuredPassword: 'test-developer-password',
  })

  assert.equal(result.statusCode, 403)
  assert.deepEqual(result.body, {
    success: false,
    error: 'Registration for this event requires developer access.',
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
