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
      if (sheet.getLastRow() === 0) {
        sheet.appendRow(registration.headers)
      }
      sheet.appendRow(registration.row)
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

function getRegistration(eventId, request, destination, competition) {
  if (eventId === 'autonix-2027') {
    const name = textValue(request.name, 120)
    const email = textValue(request.email, 254)
    const phone = textValue(request.phone, 32)
    if (
      !name ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !phone ||
      !/^[+()\d.\-\s]{6,32}$/.test(phone)
    ) {
      return null
    }
    return {
      headers: ['Submitted At', 'Event', 'Competition', 'Full Name', 'Email', 'Phone'],
      row: [
        new Date(),
        destination.event,
        safeCell(competition),
        safeCell(name),
        safeCell(email),
        safeCell(phone),
      ],
    }
  }

  if (
    eventId !== 'zakara-2t' ||
    ![3, 4].includes(request.teamSize) ||
    !Array.isArray(request.participants) ||
    request.participants.length !== request.teamSize
  ) {
    return null
  }

  const teamName = textValue(request.teamName, 100)
  const participants = request.participants.map(validateParticipant)
  if (!teamName || !participants.every(Boolean)) return null

  const fields = [
    { key: 'name', label: 'Name' },
    { key: 'college', label: 'College' },
    { key: 'collegeId', label: 'College ID' },
    { key: 'personalId', label: 'Personal ID' },
    { key: 'mobile', label: 'Mobile' },
  ]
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

  return { headers, row }
}

function validateParticipant(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const participant = {
    name: textValue(value.name, 120),
    college: textValue(value.college, 150),
    collegeId: textValue(value.collegeId, 60),
    personalId: textValue(value.personalId, 60),
    mobile: textValue(value.mobile, 32),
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
