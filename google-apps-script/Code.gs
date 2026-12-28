const EVENT_DESTINATIONS = {
  'zakara-27': {
    event: 'ZHAKARA 27',
    spreadsheetIds: {
      technical: '1_slSZhzfs_H3QoUBp0lbl_I8H6ThiO7qHXjjwGaOnbg',
      'non-technical': '152T6dFDn6Bhpg7_npaZKk0Ob9f1qDJYqpbve9HKeX1Y',
    },
    competitions: {
      'paper presentation': { category: 'technical', sheetName: 'Paper Presentation' },
      'technical quiz': { category: 'technical', sheetName: 'Technical Quiz' },
      'cad modelling': { category: 'technical', sheetName: 'CAD Modelling' },
      'identify the components': { category: 'technical', sheetName: 'Identify the Components' },
      'mind to model': { category: 'non-technical', sheetName: 'Mind to Model' },
      'visual quest': { category: 'non-technical', sheetName: 'Visual Quest' },
      'sign quest': { category: 'non-technical', sheetName: 'Sign Quest' },
      'mechanic says': { category: 'non-technical', sheetName: 'Mechanic Says' },
    },
  },
  'autonix-2027': {
    event: 'AUTONIX 2027',
    spreadsheetIds: {
      technical: '1L4U9gr57myQNQvPDm8Ofis--8EV5Wsn0Rl9AA118-qY',
      'non-technical': '13fk-fOPGoxRxGspPt59Gza8QU-rS1DotCtUDosoQt40',
    },
    competitions: {
      'paper presentation': { category: 'technical', sheetName: 'Paper Presentation' },
      'technical quiz': { category: 'technical', sheetName: 'Technical Quiz' },
      'cad modelling': { category: 'technical', sheetName: 'CAD Modelling' },
      'identify the components': { category: 'technical', sheetName: 'Identify the Components' },
      'robo rush': { category: 'non-technical', sheetName: 'ROBO Rush' },
      'sound of speed': { category: 'non-technical', sheetName: 'SOUND of speed' },
      'car modification and auction': { category: 'non-technical', sheetName: 'Car Modification and Auction' },
      'guess the beast': { category: 'non-technical', sheetName: 'Guess the Beast' },
    },
  },
}

function doPost(event) {
  try {
    const request = JSON.parse(event.postData.contents)
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('REGISTRATION_SECRET')
    if (!expectedSecret || request.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized request.' })
    }

    if (request.action === 'test-registration-email') {
      return jsonResponse(sendTestRegistrationConfirmation(request.eventId, request.competition))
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
      const spreadsheet = SpreadsheetApp.openById(destination.spreadsheetId)
      const sheet = getOrCreateSheet(spreadsheet, destination.sheetName)
      appendRegistration(sheet, registration)
    } finally {
      lock.releaseLock()
    }

    const emailResult = sendRegistrationConfirmations(registration.emailDetails)
    return jsonResponse({ success: true, ...emailResult })
  } catch (error) {
    console.error('Registration request failed:', error)
    return jsonResponse({ success: false, error: 'Unable to process registration request.' })
  }
}

function sendTestRegistrationConfirmation(eventId, competition) {
  const cleanEventId = textValue(eventId, 40)
  const cleanCompetition = textValue(competition, 100)
  const destination = getDestination(cleanEventId, cleanCompetition)
  if (!destination) return { success: false, error: 'Invalid test email details.' }

  const testRecipient = textValue(
    PropertiesService.getScriptProperties().getProperty('TEST_EMAIL_ADDRESS'),
    254,
  )
  if (!testRecipient) {
    return { success: false, error: 'Set TEST_EMAIL_ADDRESS in Script Properties before testing.' }
  }

  const participant = {
    name: 'TEST ONLY - Alex Kumar',
    email: testRecipient,
    college: 'Kongu Engineering College',
    department: 'Automobile Engineering',
    year: '2nd year',
    ...(cleanEventId === 'autonix-2027' ? { rollNo: '24AU001' } : {}),
    mobile: '9876543210',
  }
  const emailResult = sendRegistrationConfirmations({
    event: destination.event,
    competition: destination.sheetName,
    teamName: 'Velocity Crew',
    teamSize: 3,
    participants: [participant],
  })

  return {
    success: emailResult.confirmationEmailsSent === 1 && emailResult.confirmationEmailsFailed === 0,
    ...emailResult,
  }
}

function testConfirmationEmail() {
  const testRecipient = textValue(
    PropertiesService.getScriptProperties().getProperty('TEST_EMAIL_ADDRESS'),
    254,
  )
  if (!testRecipient) {
    throw new Error('Set TEST_EMAIL_ADDRESS in Script Properties before running this test.')
  }

  const emailResult = sendRegistrationConfirmations({
    event: 'AUTONIX 2027',
    competition: 'Paper Presentation',
    teamName: 'TEST ONLY - API Email Check',
    teamSize: 3,
    participants: [{
      name: 'TEST ONLY - Alex Kumar',
      email: testRecipient,
      college: 'Kongu Engineering College (TEST)',
      department: 'Automobile Engineering',
      year: '2nd year',
      rollNo: 'TEST-24AU001',
      mobile: '9876543210',
    }],
  })
  console.log('Confirmation email test result: ' + JSON.stringify(emailResult))
  return emailResult
}

function setupRegistrationSheets() {
  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    const spreadsheets = {}
    Object.keys(EVENT_DESTINATIONS).forEach((eventId) => {
      const event = EVENT_DESTINATIONS[eventId]
      Object.keys(event.competitions).forEach((competitionName) => {
        const competition = event.competitions[competitionName]
        const spreadsheetId = event.spreadsheetIds[competition.category]
        const spreadsheet = spreadsheets[spreadsheetId] ||
          (spreadsheets[spreadsheetId] = SpreadsheetApp.openById(spreadsheetId))
        getOrCreateSheet(spreadsheet, competition.sheetName)
      })
    })
  } finally {
    lock.releaseLock()
  }
  MailApp.getRemainingDailyQuota()
}

function getOrCreateSheet(spreadsheet, sheetName) {
  return spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName)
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
  const event = EVENT_DESTINATIONS[eventId]
  const competitionDestination = event && event.competitions[competition.toLowerCase()]
  if (!competitionDestination) return null
  return {
    event: event.event,
    spreadsheetId: event.spreadsheetIds[competitionDestination.category],
    sheetName: competitionDestination.sheetName,
  }
}

function getRegistration(eventId, request, destination, competition) {
  const expectedTeamSizes = [3, 4]
  const teamName = textValue(request.teamName, 100)
  const paymentScreenshotLink = eventId === 'zakara-27'
    ? httpsUrlValue(request.paymentScreenshotLink, 2048)
    : ''
  if (
    (eventId !== 'autonix-2027' && eventId !== 'zakara-27') ||
    !expectedTeamSizes.includes(request.teamSize) ||
    !teamName ||
    (eventId === 'zakara-27' && !paymentScreenshotLink) ||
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

  return {
    headers,
    row,
    emailDetails: {
      event: destination.event,
      competition,
      teamName,
      participants,
    },
  }
}

function sendRegistrationConfirmations(emailDetails) {
  let sent = 0
  let failed = 0
  const emailResults = []
  const teamSize = emailDetails.teamSize || emailDetails.participants.length

  emailDetails.participants.forEach((participant, index) => {
    const details = [
      'Name: ' + participant.name,
      'Email: ' + participant.email,
      'College: ' + participant.college,
      'Department: ' + participant.department,
      'Year: ' + participant.year,
    ]
    if (participant.rollNo) details.push('Roll No.: ' + participant.rollNo)
    details.push('Mobile: ' + participant.mobile)

    const body = [
      'Hello ' + participant.name + ',',
      '',
      'You are officially registered. Keep this email as your confirmation for event participation at your college.',
      '',
      'Event: ' + emailDetails.event,
      'Competition: ' + emailDetails.competition,
      'Team name: ' + emailDetails.teamName,
      'Team size: ' + teamSize + ' members',
      '',
      'Your participant details:',
      ...details,
      '',
      'Please keep these details for your reference. If you have questions, contact the event organizers.',
    ].join('\n')

    const accent = emailDetails.event === 'ZHAKARA 27' ? '#338cff' : '#f04432'
    const detailRows = [
      ['Name', participant.name],
      ['Email', participant.email],
      ['College', participant.college],
      ['Department', participant.department],
      ['Year', participant.year],
      ...(participant.rollNo ? [['Roll No.', participant.rollNo]] : []),
      ['Mobile', participant.mobile],
    ].map(([label, value]) => (
      '<tr>' +
        '<td style="padding:9px 12px;color:#aeb5bf;border-bottom:1px solid #263241;font-size:13px">' + escapeHtml(label) + '</td>' +
        '<td style="padding:9px 12px;color:#f5f6f7;border-bottom:1px solid #263241;font-size:13px;font-weight:600">' + escapeHtml(value) + '</td>' +
      '</tr>'
    )).join('')
    const htmlBody =
      '<div style="margin:0;padding:32px 12px;background:#080b11;font-family:Arial,Helvetica,sans-serif;color:#f5f6f7">' +
        '<div style="max-width:600px;margin:0 auto;border:1px solid #263241;border-radius:16px;overflow:hidden;background:#111923">' +
          '<div style="height:4px;background:' + accent + '"></div>' +
          '<div style="padding:28px 28px 12px">' +
            '<p style="margin:0 0 10px;color:' + accent + ';font-size:11px;font-weight:700;letter-spacing:2px">REGISTRATION CONFIRMED</p>' +
            '<h1 style="margin:0 0 14px;font-size:26px;line-height:1.2;color:#fff">You’re registered for ' + escapeHtml(emailDetails.event) + '!</h1>' +
            '<p style="margin:0;color:#c2c6cd;font-size:14px;line-height:1.65">Hello ' + escapeHtml(participant.name) + ', your team is confirmed for ' + escapeHtml(emailDetails.competition) + '. Keep this email handy; you may need to show it at your college as proof of event participation.</p>' +
          '</div>' +
          '<div style="margin:16px 28px;padding:16px;border:1px solid #263241;border-radius:10px;background:#0b1119">' +
            '<p style="margin:0 0 8px;color:#8f9baa;font-size:11px;font-weight:700;letter-spacing:1.5px">EVENT DETAILS</p>' +
            '<p style="margin:0 0 6px;color:#fff;font-size:16px;font-weight:700">' + escapeHtml(emailDetails.event) + '</p>' +
            '<p style="margin:0;color:#c2c6cd;font-size:13px;line-height:1.6">Competition: ' + escapeHtml(emailDetails.competition) + '<br>Team: ' + escapeHtml(emailDetails.teamName) + '<br>Team size: ' + teamSize + ' members</p>' +
          '</div>' +
          '<div style="padding:4px 28px 24px">' +
            '<p style="margin:8px 0;color:#8f9baa;font-size:11px;font-weight:700;letter-spacing:1.5px">YOUR PARTICIPANT DETAILS</p>' +
            '<table role="presentation" style="width:100%;border-collapse:collapse;background:#0b1119;border:1px solid #263241;border-radius:10px">' + detailRows + '</table>' +
            '<p style="margin:18px 0 0;color:#aeb5bf;font-size:12px;line-height:1.6">If you cannot find this message in your inbox later, check Spam, Junk, or Promotions. Thank you for registering!</p>' +
          '</div>' +
        '</div>' +
      '</div>'

    try {
      MailApp.sendEmail({
        to: participant.email,
        subject: 'You’re registered for ' + emailDetails.event + ' — ' + emailDetails.competition,
        body,
        htmlBody,
      })
      sent += 1
      emailResults.push({ recipient: participant.email, success: true })
    } catch (error) {
      failed += 1
      console.error('Registration confirmation email failed for participant ' + (index + 1) + ':', error)
      emailResults.push({
        recipient: participant.email,
        success: false,
        error: 'Email send failed. Check Apps Script execution logs for details.',
      })
    }
  })

  return {
    confirmationEmailsSent: sent,
    confirmationEmailsFailed: failed,
    emailResults,
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function httpsUrlValue(value, maxLength) {
  const text = textValue(value, maxLength)
  return text && /^https:\/\/\S+$/i.test(text) ? text : ''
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
