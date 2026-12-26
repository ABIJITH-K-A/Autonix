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
    const name = textValue(request.name, 120)
    const email = textValue(request.email, 254)
    const phone = textValue(request.phone, 32)
    const destination = getDestination(eventId, competition)

    if (
      !destination ||
      !name ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !phone ||
      !/^[+()\d.\-\s]{6,32}$/.test(phone)
    ) {
      return jsonResponse({ success: false, error: 'Invalid registration details.' })
    }

    const lock = LockService.getScriptLock()
    lock.waitLock(10000)
    try {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID)
      const sheet = spreadsheet.getSheetByName(destination.sheetName) ||
        spreadsheet.insertSheet(destination.sheetName)
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(['Submitted At', 'Event', 'Competition', 'Full Name', 'Email', 'Phone'])
      }
      sheet.appendRow([
        new Date(),
        destination.event,
        safeCell(competition),
        safeCell(name),
        safeCell(email),
        safeCell(phone),
      ])
    } finally {
      lock.releaseLock()
    }

    return jsonResponse({ success: true })
  } catch (error) {
    console.error('Registration write failed:', error)
    return jsonResponse({ success: false, error: 'Unable to save registration.' })
  }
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
