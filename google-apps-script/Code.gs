const SPREADSHEET_ID = '1yzqFWK9QzQLsFa-oJX4G_eR1enq-zwTiwMooN6-sD3Q'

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

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents)
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('REGISTRATION_SECRET')
    if (!expectedSecret || request.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized request.' })
    }

    const eventId = textValue(request.eventId, 40)
    const competition = textValue(request.competition, 100)
    const destination = getDestination(eventId, competition)
    if (!destination) {
      return jsonResponse({ success: false, error: 'Invalid registration details.' })
    }

    const registration = getRegistration(eventId, request, destination, competition)
    if (!registration) {
      return jsonResponse({ success: false, error: 'Invalid registration details.' })
    }

    const lock = LockService.getScriptLock()
    lock.waitLock(10000)
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID)
      const sheet = spreadsheet.getSheetByName(destination.sheetName) ||
        spreadsheet.insertSheet(destination.sheetName)
      appendRegistration(sheet, registration)
    } finally {
      lock.releaseLock()
    }

    return jsonResponse({ success: true })
  } catch (error) {
    console.error('Registration write failed:', error)
    return jsonResponse({ success: false, error: 'Unable to save registration.' })
  }
}

function appendRegistration(sheet, registration) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(registration.headers)
    sheet.appendRow(registration.row)
    return
  }

  const existingHeaders = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getValues()[0]
    .map(String)
  const missingHeaders = registration.headers.filter((header) => !existingHeaders.includes(header))
  if (missingHeaders.length > 0) {
    sheet.getRange(1, existingHeaders.length + 1, 1, missingHeaders.length)
      .setValues([missingHeaders])
  }

  const valuesByHeader = {}
  registration.headers.forEach((header, index) => {
    valuesByHeader[header] = registration.row[index]
  })
  sheet.appendRow(existingHeaders.concat(missingHeaders).map((header) => (
    Object.prototype.hasOwnProperty.call(valuesByHeader, header) ? valuesByHeader[header] : ''
  )))
}

function getDestination(eventId, competition) {
  if (eventId === 'autonix-2027') {
    return { event: 'AUTONIX 2027', sheetName: 'AUTONIX 2027' }
  }
  if (eventId === 'zakara-2t') {
    const sheetName = ZAKARA_SHEETS[competition.toLowerCase()]
    if (sheetName) return { event: 'ZAKARA 27', sheetName: sheetName }
  }
  return null
}

function getRegistration(eventId, request, destination, competition) {
  const expectedTeamSizes = [3, 4]
  const teamName = textValue(request.teamName, 100)
  const paymentScreenshotLink = eventId === 'zakara-2t'
    ? httpsUrlValue(request.paymentScreenshotLink, 2048)
    : ''
  if (
    (eventId !== 'autonix-2027' && eventId !== 'zakara-2t') ||
    !expectedTeamSizes.includes(request.teamSize) ||
    !teamName ||
    (eventId === 'zakara-2t' && !paymentScreenshotLink) ||
    !Array.isArray(request.participants) ||
    request.participants.length !== request.teamSize
  ) {
    return null
  }

  const participants = request.participants.map((participant) => validateParticipant(participant, eventId))
  if (!participants.every(Boolean)) return null

  const fields = [
    { key: 'name', label: 'Name' },
    { key: 'college', label: 'College' },
    { key: 'department', label: 'Department' },
    { key: 'year', label: 'Year' },
  ]
  if (eventId === 'autonix-2027') fields.push({ key: 'rollNo', label: 'Roll No.' })
  fields.push({ key: 'email', label: 'Email' }, { key: 'mobile', label: 'Mobile' })
  const headers = ['Submitted At', 'Event', 'Competition', 'Team Name', 'Team Size']
  const row = [
    new Date(),
    destination.event,
    safeCell(competition),
    safeCell(teamName),
    request.teamSize,
  ]

  for (let index = 0; index < 4; index += 1) {
    const memberLabel = index === 0 ? 'Team Lead' : 'Member ' + (index + 1)
    fields.forEach((field) => {
      headers.push(memberLabel + ' ' + field.label)
      row.push(participants[index] ? safeCell(participants[index][field.key]) : '')
    })
  }
  if (paymentScreenshotLink) {
    headers.push('Payment Screenshot Drive Link')
    row.push(safeCell(paymentScreenshotLink))
  }

  return { headers, row }
}

function httpsUrlValue(value, maxLength) {
  const text = textValue(value, maxLength)
  return text && /^https:\/\/\S+$/i.test(text) ? text : ''
}

function validateParticipant(value, eventId) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const participant = {
    name: textValue(value.name, 120),
    college: textValue(value.college, 150),
    department: textValue(value.department, 120),
    year: textValue(value.year, 40),
    ...(eventId === 'autonix-2027' ? { rollNo: textValue(value.rollNo, 60) } : {}),
    email: textValue(value.email, 254),
    mobile: textValue(value.mobile, 32),
  }
  const validEmail = eventId === 'autonix-2027'
    ? /^[^\s@]+@kongu\.edu$/i.test(participant.email)
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(participant.email)
  if (
    !participant.name ||
    !participant.college ||
    !participant.department ||
    !participant.year ||
    (eventId === 'autonix-2027' && !participant.rollNo) ||
    !participant.email ||
    !validEmail ||
    !participant.mobile ||
    !/^[+()\d.\-\s]{6,32}$/.test(participant.mobile)
  ) {
    return null
  }
  return participant
}

function textValue(value, maxLength) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  return text.length > 0 && text.length <= maxLength ? text : ''
}

function safeCell(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value
}

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON)
}
