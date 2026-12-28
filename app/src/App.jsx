import { useEffect, useState } from 'react'
import './App.css'

const events = [
  {
    id: 'zakara-27',
    cardNumber: 'NO. 01',
    title: 'ZHAKARA 27',
    category: 'National Symposium',
    theme: 'blue',
    date: 'FEB 20',
    time: '9:30 AM',
    location: 'Automobile Department',
    registrationOpen: false,
    description: 'A national-level technical symposium to accelerate, compete, and innovate. Refreshments and lunch will be provided.',
    price: 'Registration fee ₹200 per head',
    poster: '/events/ZAKARA%E2%80%9927%20Neon%20Racing%20Poster.png',
    hoverArt: '/events/blue-car-racing-right.png',
  },
  {
    id: 'autonix-2027',
    cardNumber: 'NO. 02',
    title: 'AUTONIX 2027',
    category: 'Intra College Symposium',
    theme: 'red',
    date: 'JAN 30',
    time: '9:30 AM',
    location: 'Automobile Department',
    registrationOpen: true,
    description: 'An intra-college technical and non-technical symposium for future innovators.',
    price: 'Registration open',
    poster: '/events/AUTONIX%202027%20Racing%20Championship.png',
    hoverArt: '/events/red-car-racing-left.png',
  },
]

const competitionGroups = [
  {
    id: 'technical',
    title: 'Technical events',
    competitions: [
      {
        title: 'Paper Presentation',
        image: '/events/competitions/autonix-paper-presentation.png',
        description: 'Present an original engineering idea, automotive technology, or practical technical solution. Explain your approach and findings to the judging panel.',
      },
      {
        title: 'Technical Quiz',
        image: '/events/competitions/autonix-technical-quiz.png',
        description: 'Take on a timed quiz about automobile engineering, vehicle systems, motorsport, and emerging mobility technology.',
      },
      {
        title: 'CAD Modelling',
        image: '/events/competitions/autonix-cad-modelling.png',
        description: 'Create a precise 3D model of an assigned automotive component, showing accurate dimensions and sound design decisions.',
      },
      {
        title: 'Identify the Components',
        image: '/events/competitions/autonix-identify-components.png',
        description: 'Identify vehicle components from visual clues and explain each part’s purpose and place in the vehicle system.',
      },
    ],
  },
  {
    id: 'non-technical',
    title: 'Non-technical events',
    competitions: [
      {
        title: 'ROBO Rush',
        image: '/events/competitions/autonix-robo-rush.png',
        description: 'Race your robot through a timed course, clear obstacles, and reach the finish with speed and control.',
      },
      {
        title: 'SOUND of speed',
        image: '/events/competitions/autonix-sound-of-speed.png',
        description: 'Listen to engine and vehicle sounds and identify the machine behind the noise before time runs out.',
      },
      {
        title: 'Car Modification and Auction',
        image: '/events/competitions/autonix-car-auction.png',
        description: 'Choose upgrades, plan a build for its purpose, and make smart bids as cars and parts come up for auction.',
      },
      {
        title: 'Guess the Beast',
        image: '/events/competitions/autonix-guess-the-beast.png',
        description: 'Use visual clues, specifications, and hints to identify the performance car hidden behind the reveal.',
      },
    ],
  },
]

const zakaraCompetitionGroups = [
  {
    id: 'technical',
    title: 'Technical events',
    competitions: [
      {
        title: 'Paper Presentation',
        image: '/events/competitions/zakara-paper-presentation.png',
        description: 'Present an original engineering idea, automotive technology, or practical technical solution. Explain your approach and findings to the judging panel.',
      },
      {
        title: 'Technical Quiz',
        image: '/events/competitions/zakara-technical-quiz.png',
        description: 'Take on a timed quiz about automobile engineering, vehicle systems, motorsport, and emerging mobility technology.',
      },
      {
        title: 'CAD Modelling',
        image: '/events/competitions/zakara-cad-modelling.png',
        description: 'Create a precise 3D model of an assigned automotive component, showing accurate dimensions and sound design decisions.',
      },
      {
        title: 'Identify the Components',
        image: '/events/competitions/zakara-identify-components.png',
        description: 'Identify vehicle components from visual clues and explain each part’s purpose and place in the vehicle system.',
      },
    ],
  },
  {
    id: 'non-technical',
    title: 'Non-technical events',
    competitions: [
      {
        title: 'Mind to Model',
        image: '/events/competitions/zakara-mind-to-model.png',
        description: 'Turn an idea or a given design challenge into a clear model. Show how your concept could work and explain the thinking behind it.',
      },
      {
        title: 'Visual Quest',
        image: '/events/competitions/zakara-visual-quest.png',
        description: 'Solve a series of automotive picture clues by spotting details, making connections, and identifying what each image is showing.',
      },
      {
        title: 'Sign Quest',
        image: '/events/competitions/zakara-sign-quest.png',
        description: 'Recognize road signs and automotive symbols from visual clues, then match each one to its meaning.',
      },
      {
        title: 'Mechanic Says',
        image: '/events/competitions/zakara-mechanic-says.png',
        description: 'Follow the mechanic’s calls in a fast-paced challenge. Listen carefully, react quickly, and complete each workshop task correctly.',
      },
    ],
  },
]

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

function getRouteEventId() {
  const routeMatch = window.location.pathname.match(/^\/events\/([^/]+)(?:\/register\/[^/]+)?\/?$/)
  return routeMatch && events.some((event) => event.id === routeMatch[1]) ? routeMatch[1] : null
}

function competitionSlug(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function getRouteRegistration() {
  const routeMatch = window.location.pathname.match(/^\/events\/([^/]+)\/register\/([^/]+)\/?$/)
  if (!routeMatch) return null

  const event = events.find((item) => item.id === routeMatch[1])
  if (!event) return null
  const groups = event.id === 'zakara-27' ? zakaraCompetitionGroups : competitionGroups
  const competition = groups
    .flatMap((group) => group.competitions)
    .find((item) => competitionSlug(item.title) === routeMatch[2])
  if (!competition) return null

  return {
    ...event,
    eventId: event.id,
    id: `${event.id}-register-${routeMatch[2]}`,
    title: competition.title,
    competition: competition.title,
  }
}

function isErrorRoute() {
  const pathname = window.location.pathname
  if (pathname === '/') return false

  const eventRouteMatch = pathname.match(/^\/events\/([^/]+)\/?$/)
  if (eventRouteMatch) {
    return !events.some((event) => event.id === eventRouteMatch[1])
  }

  const registrationRouteMatch = pathname.match(/^\/events\/([^/]+)\/register\/([^/]+)\/?$/)
  if (registrationRouteMatch) {
    return getRouteRegistration() === null
  }

  return true
}

function emptyParticipant() {
  return { name: '', college: '', department: '', year: '', rollNo: '', email: '', mobile: '' }
}

function getRegistrationValidationErrors(form) {
  if (!form) return []
  return Array.from(form.querySelectorAll('input, select, textarea'))
    .filter((field) => !field.disabled && (
      !field.validity.valid || (field.type === 'text' && field.required && !field.value.trim())
    ))
    .map((field) => {
      const labelNode = Array.from(field.closest('label')?.childNodes || [])
        .find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
      const label = labelNode?.textContent.trim() || field.name || 'This field'
      const message = field.type === 'text' && !field.value.trim()
        ? 'Enter a value; spaces alone are not accepted.'
        : field.validationMessage
      return `${label}: ${message}`
    })
}

function App() {
  const showConfirmationPreview = import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get('preview') === 'registration-confirmation'
  const [pageEventId, setPageEventId] = useState(getRouteEventId)
  const [expandedCompetitionType, setExpandedCompetitionType] = useState(null)
  const [flippedCompetitionId, setFlippedCompetitionId] = useState(null)
  const [registrationEvent, setRegistrationEvent] = useState(getRouteRegistration)
  const [participants, setParticipants] = useState(() => Array.from({ length: 4 }, emptyParticipant))
  const [teamSize, setTeamSize] = useState(showConfirmationPreview ? 3 : 4)
  const [teamName, setTeamName] = useState(showConfirmationPreview ? 'Velocity Crew' : '')
  const [hoveredEventId, setHoveredEventId] = useState(null)
  const [focusedEventId, setFocusedEventId] = useState(null)
  const [selectedBackgroundId, setSelectedBackgroundId] = useState(null)
  const [submitted, setSubmitted] = useState(showConfirmationPreview)
  const [confirmationEmailStatus, setConfirmationEmailStatus] = useState(showConfirmationPreview ? 'sent' : null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [developerPassword, setDeveloperPassword] = useState('')
  const [isDeveloperUnlocked, setIsDeveloperUnlocked] = useState(false)
  const [isUnlocking, setIsUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState('')
  const [validationErrors, setValidationErrors] = useState([])
  const [showErrorPage, setShowErrorPage] = useState(isErrorRoute)
  const activeBackgroundId = hoveredEventId || focusedEventId || selectedBackgroundId || pageEventId
  const activeBackgroundEvent = events.find((event) => event.id === activeBackgroundId)
  const pageEvent = events.find((event) => event.id === pageEventId)
  const activeCompetitionGroups = pageEvent?.id === 'zakara-27' ? zakaraCompetitionGroups : competitionGroups
  const isZakaraRegistration = registrationEvent?.eventId === 'zakara-27'

  useEffect(() => {
    function syncRoute() {
      const routeEventId = getRouteEventId()
      setPageEventId(routeEventId)
      setRegistrationEvent(getRouteRegistration())
      setSelectedBackgroundId(routeEventId)
      setExpandedCompetitionType(null)
      setFlippedCompetitionId(null)
      setSubmitted(false)
      setConfirmationEmailStatus(null)
      setSubmitError('')
      setDeveloperPassword('')
      setIsDeveloperUnlocked(false)
      setIsUnlocking(false)
      setUnlockError('')
      setParticipants(Array.from({ length: 4 }, emptyParticipant))
      setTeamSize(4)
      setTeamName('')
      setShowErrorPage(isErrorRoute())
    }

    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  function openRegistration(event) {
    const eventId = event.eventId || event.id
    const slug = competitionSlug(event.competition)
    window.history.pushState({}, '', `/events/${eventId}/register/${slug}`)
    setShowErrorPage(false)
    setPageEventId(eventId)
    setRegistrationEvent({ ...event, eventId })
    setParticipants(Array.from({ length: 4 }, emptyParticipant))
    setTeamSize(4)
    setTeamName('')
    setSubmitted(false)
    setConfirmationEmailStatus(null)
    setSubmitError('')
    setDeveloperPassword('')
    setIsDeveloperUnlocked(false)
    setUnlockError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openEventDetails(event) {
    window.history.pushState({}, '', `/events/${event.id}`)
    setShowErrorPage(false)
    setPageEventId(event.id)
    setSelectedBackgroundId(event.id)
    setExpandedCompetitionType(null)
    setFlippedCompetitionId(null)
    setDeveloperPassword('')
    setIsDeveloperUnlocked(false)
    setUnlockError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function returnToEvents() {
    window.history.pushState({}, '', '/')
    setShowErrorPage(false)
    setPageEventId(null)
    setRegistrationEvent(null)
    setSelectedBackgroundId(null)
    setExpandedCompetitionType(null)
    setFlippedCompetitionId(null)
    setDeveloperPassword('')
    setIsDeveloperUnlocked(false)
    setUnlockError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function updateParticipant(index, field, value) {
    setParticipants((current) => current.map((participant, memberIndex) => (
      memberIndex === index ? { ...participant, [field]: value } : participant
    )))
  }

  function resizeTeam(nextSize) {
    setTeamSize(nextSize)
  }

  function returnToCompetitionPage() {
    window.history.pushState({}, '', `/events/${registrationEvent.eventId}`)
    setRegistrationEvent(null)
    setExpandedCompetitionType(null)
    setFlippedCompetitionId(null)
    setSubmitted(false)
    setConfirmationEmailStatus(null)
    setSubmitError('')
    setDeveloperPassword('')
    setIsDeveloperUnlocked(false)
    setUnlockError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function unlockZakaraRegistration(formEvent) {
    formEvent.preventDefault()
    setIsUnlocking(true)
    setUnlockError('')

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unlock',
          eventId: 'zakara-27',
          registrationPassword: developerPassword,
        }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'Developer access could not be verified.')
      }

      setIsDeveloperUnlocked(true)
    } catch (error) {
      setUnlockError(
        error instanceof Error ? error.message : 'Developer access could not be verified.',
      )
    } finally {
      setIsUnlocking(false)
    }
  }

  async function submitTeamRegistration(formEvent) {
    formEvent.preventDefault()
    const form = formEvent.currentTarget
    const errors = getRegistrationValidationErrors(form)
    setValidationErrors(errors)
    if (errors.length) {
      form.querySelector(':invalid:not(:disabled)')?.focus()
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    setConfirmationEmailStatus(null)

    try {
      const formData = new FormData(formEvent.currentTarget)
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: registrationEvent.eventId || 'zakara-27',
          competition: registrationEvent.competition || registrationEvent.title,
          ...(isZakaraRegistration ? { registrationPassword: developerPassword } : {}),
          teamName,
          teamSize,
          participants: participants.slice(0, teamSize),
          ...(registrationEvent.eventId === 'zakara-27'
            ? { paymentScreenshotLink: formData.get('paymentScreenshotLink') }
            : {}),
        }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'We could not save your registration. Please try again.')
      }

      const expectedEmailCount = participants.slice(0, teamSize).length
      const hasEmailStatus = Number.isInteger(result.confirmationEmailsSent) &&
        Number.isInteger(result.confirmationEmailsFailed) &&
        result.confirmationEmailsSent + result.confirmationEmailsFailed === expectedEmailCount
      setConfirmationEmailStatus(
        !hasEmailStatus
          ? 'unknown'
          : result.confirmationEmailsSent === expectedEmailCount
            ? 'sent'
            : 'partial',
      )
      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'We could not save your registration. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main
      className={`app-shell${activeBackgroundEvent ? ` has-event-background has-${activeBackgroundEvent.theme}-background` : ''}`}
      style={{
        '--site-hover-art': `url("${activeBackgroundEvent?.hoverArt || ''}")`,
      }}
    >
      <header className="topbar">
        <div className="header-logo-slot header-logo-left-slot">
          <img className="header-logo header-logo-left" src="/events/l2.png" alt="I-GAUGE logo" />
        </div>
        <div className="header-center-group">
          <img className="header-logo header-logo-center" src="/events/kec.png" alt="Kongu Engineering College logo" />
          <span className="header-location-label">PERUNDURAI, ERODE - 638 060</span>
        </div>
        <div className="header-logo-slot header-logo-right-slot">
          <img className="header-logo header-logo-right" src="/events/l1.png" alt="AEA logo" />
        </div>
        <div className="header-department-label">DEPARTMENT OF AUTOMOBILE ENGINEERING</div>
        <div className="header-association-label">AUTOMOBILE ENGINEERING ASSOCIATION</div>
      </header>

      {showErrorPage ? (
        <section className="error-page" role="main" aria-labelledby="error-page-title">
          <div className="error-page-code" aria-hidden="true">404</div>
          <p className="eyebrow">PAGE NOT FOUND</p>
          <h1 id="error-page-title">We lost this route.</h1>
          <p className="error-page-copy">
            The address may be incorrect or the page may no longer be available.
            Contact the admin or event organizers if you need help.
          </p>
          <button
            className="submit-button error-page-button"
            type="button"
            onClick={returnToEvents}
          >
            Return to events
          </button>

          <div className="error-contact-grid" aria-label="Admin and event organizer contacts">
            <article className="error-contact-card">
              <img src="/events/ratty.png" alt="Abijith K A" />
              <div>
                <span>Website admin · Ratty</span>
                <h2>ABIJITH K A</h2>
                <div className="error-contact-links">
                  <a href="mailto:abijithka2007@gmail.com">Email</a>
                  <a href="https://www.instagram.com/mr_ratty_?hvrq=anR0a2gwMXVsZmhu&utm_source=qr" target="_blank" rel="noreferrer">Instagram</a>
                </div>
              </div>
            </article>
            <article className="error-contact-card">
              <div className="error-contact-placeholder" aria-hidden="true">AEA</div>
              <div>
                <span>Event organizers</span>
                <h2>Organizer contact details</h2>
                <p className="error-contact-pending">Details will be added here soon.</p>
              </div>
            </article>
          </div>
        </section>
      ) : registrationEvent ? (
        <section
          className={`registration-page registration-page--${pageEvent?.theme || 'blue'}`}
          style={{ '--event-accent': pageEvent?.theme === 'red' ? '#f04432' : '#338cff' }}
        >
          <button
            className="back-to-events registration-back-button"
            type="button"
            onClick={returnToCompetitionPage}
          >
            <span aria-hidden="true">←</span> Back to competitions
          </button>
          <header className="registration-page-heading">
            <p className="eyebrow">{pageEvent?.title} · TEAM REGISTRATION</p>
            <h1>{registrationEvent.title}</h1>
            <p>
              {registrationEvent.registrationOpen || (isZakaraRegistration && isDeveloperUnlocked)
                ? 'Choose a team of three or four members.'
                : 'Registration for this event is closed for now.'}
            </p>
          </header>

          {isZakaraRegistration && !isDeveloperUnlocked ? (
            <section className="registration-panel">
              <p className="eyebrow">DEVELOPER ACCESS</p>
              <h2>Unlock Zhakara registration</h2>
              <p>Enter the developer password to continue.</p>
              <form className="registration-form" onSubmit={unlockZakaraRegistration}>
                <label>
                  Developer password
                  <input
                    className="registration-input"
                    type="password"
                    autoComplete="current-password"
                    maxLength={128}
                    required
                    disabled={isUnlocking}
                    value={developerPassword}
                    onChange={(inputEvent) => setDeveloperPassword(inputEvent.target.value)}
                  />
                </label>
                {unlockError && <p className="registration-error" role="alert">{unlockError}</p>}
                <button className="submit-button registration-next-button" type="submit" disabled={isUnlocking}>
                  {isUnlocking ? 'Checking password…' : 'Unlock registration'}
                </button>
              </form>
            </section>
          ) : submitted ? (
            <section className="registration-panel success-state" role="status">
              <div className="success-icon" aria-hidden="true"><span className="success-check">✓</span></div>
              <p className="eyebrow">REGISTRATION SAVED</p>
              <h2>Registration received</h2>
              <p>
                Your team registration for <strong>{registrationEvent.title}</strong> was saved.
                {isZakaraRegistration && ' Payment will be verified separately.'}
              </p>
              <div className="success-details" aria-label="Registration details">
                <p><span>Event</span><strong>{pageEvent?.title}</strong></p>
                <p><span>Team</span><strong>{teamName}</strong></p>
                <p><span>Members</span><strong>{teamSize}</strong></p>
                {pageEvent?.date && <p><span>Date</span><strong>{pageEvent.date}</strong></p>}
                {pageEvent?.time && <p><span>Time</span><strong>{pageEvent.time}</strong></p>}
                {pageEvent?.location && <p><span>Location</span><strong>{pageEvent.location}</strong></p>}
              </div>
              {confirmationEmailStatus === 'sent' && (
                <>
                  <p>A registration confirmation email was sent to each team member's registered email address.</p>
                  <p>Keep this email safe. You may need to show it at your college to confirm your event participation.</p>
                  <p>If it is not in your inbox, check your Spam, Junk, or Promotions folder. You can also search your mailbox for “registration confirmation”.</p>
                </>
              )}
              {confirmationEmailStatus === 'partial' && (
                <p>Registration was saved, but we could not confirm that an email reached every team member. Check your Inbox, Spam, Junk, and Promotions folders, and contact the organizers if a team member cannot find the confirmation. Keep the email safe to show at your college as proof of event participation.</p>
              )}
              {confirmationEmailStatus === 'unknown' && (
                <p>Registration was saved, but we could not confirm email delivery. Check your Inbox, Spam, Junk, and Promotions folders. Keep the confirmation email safe to show at your college as proof of event participation, and contact the organizers if it does not arrive.</p>
              )}
              <button
                className="submit-button registration-next-button"
                type="button"
                onClick={returnToEvents}
              >
                Back to main page
              </button>
            </section>
          ) : (
            <form
              className="registration-panel registration-form"
              onSubmit={submitTeamRegistration}
              onInput={(inputEvent) => {
                if (validationErrors.length) {
                  setValidationErrors(getRegistrationValidationErrors(inputEvent.currentTarget))
                }
              }}
              aria-busy={isSubmitting}
              noValidate
            >
              <p className="eyebrow">TEAM DETAILS</p>
              <h2>Register your team</h2>
              <div className="registration-team-controls">
                <label>
                  <span className="registration-control-title">Team name</span>
                  <input
                    className="registration-input"
                    type="text"
                    name="teamName"
                    placeholder="e.g. Thunder Wheels"
                    maxLength={100}
                    required
                    disabled={isSubmitting}
                    value={teamName}
                    onChange={(inputEvent) => setTeamName(inputEvent.target.value)}
                  />
                  <span className="registration-field-hint">Use a unique name for your team.</span>
                </label>
                <label>
                  <span className="registration-control-title">Number of team members</span>
                  <select
                    className="registration-input"
                    value={teamSize}
                    disabled={isSubmitting}
                    onChange={(inputEvent) => resizeTeam(Number(inputEvent.target.value))}
                  >
                    <option value={3}>3 members</option>
                    <option value={4}>4 members</option>
                  </select>
                </label>
              </div>
              {isZakaraRegistration && (
                <p className="registration-intro">
                  Registration is ₹200 per head, ₹{teamSize * 200} for {teamSize} members.
                </p>
              )}
              <div className="registration-member-list">
                {participants.slice(0, teamSize).map((participant, index) => (
                  <fieldset className="registration-member-card" key={index} disabled={isSubmitting}>
                    <legend>Team member {index + 1}</legend>
                    <label>
                      Name
                      <input type="text" autoComplete="name" placeholder="e.g. Arun Kumar" maxLength={120} required value={participant.name} onChange={(inputEvent) => updateParticipant(index, 'name', inputEvent.target.value)} />
                    </label>
                    <label>
                      College
                      <input type="text" placeholder="e.g. Kongu Engineering College" maxLength={150} required value={participant.college} onChange={(inputEvent) => updateParticipant(index, 'college', inputEvent.target.value)} />
                    </label>
                    <label>
                      Department
                      <input type="text" placeholder="e.g. Automobile Engineering" maxLength={120} required value={participant.department} onChange={(inputEvent) => updateParticipant(index, 'department', inputEvent.target.value)} />
                    </label>
                    <label>
                      Year
                      <input type="text" maxLength={40} placeholder="e.g. 2nd year" required value={participant.year} onChange={(inputEvent) => updateParticipant(index, 'year', inputEvent.target.value)} />
                    </label>
                    {!isZakaraRegistration && (
                      <label>
                        Roll No.
                        <input type="text" placeholder="e.g. 23AU001" maxLength={60} required value={participant.rollNo} onChange={(inputEvent) => updateParticipant(index, 'rollNo', inputEvent.target.value)} />
                      </label>
                    )}
                    <label>
                      Email ID
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder={isZakaraRegistration ? "e.g. name@example.com" : "e.g. name@kongu.edu"}
                        maxLength={254}
                        pattern={isZakaraRegistration ? undefined : '.+@[Kk][Oo][Nn][Gg][Uu][.][Ee][Dd][Uu]'}
                        title={isZakaraRegistration ? undefined : 'Use your @kongu.edu email address.'}
                        required
                        value={participant.email}
                        onChange={(inputEvent) => updateParticipant(index, 'email', inputEvent.target.value)}
                      />
                      <span className="registration-field-hint">
                        {isZakaraRegistration ? 'Use an active email for updates.' : 'Use your @kongu.edu email address.'}
                      </span>
                    </label>
                    <label>
                      Mobile No.
                      <input type="tel" autoComplete="tel" inputMode="tel" placeholder="e.g. 9876543210" pattern="(?:[+]91(?: |-)?)?[6-9](?:(?: |-)?[0-9]){9}" title="Enter a 10-digit Indian mobile beginning 6–9; you may prefix it with +91." maxLength={32} required value={participant.mobile} onChange={(inputEvent) => updateParticipant(index, 'mobile', inputEvent.target.value)} />
                      <span className="registration-field-hint">Use a 10-digit Indian mobile beginning 6–9, with an optional +91 prefix.</span>
                    </label>
                  </fieldset>
                ))}
              </div>
              {isZakaraRegistration && (
                <section className="payment-details" aria-labelledby="payment-details-title">
                  <h2 id="payment-details-title">Payment</h2>
                  <img src="/events/gpay.jpeg" alt="Google Pay payment QR code" />
                  <p>₹200 per head · ₹{teamSize * 200} for {teamSize} members</p>
                  <label>
                    Payment screenshot Drive link
                    <input
                      className="registration-input"
                      name="paymentScreenshotLink"
                      type="url"
                      placeholder="https://drive.google.com/file/d/..."
                      pattern="https://drive[.]google[.]com/(file/d/[A-Za-z0-9_-]{10,}(/view)?/?([?].*)?|open[?]id=[A-Za-z0-9_-]{10,}.*|uc[?].*id=[A-Za-z0-9_-]{10,}.*)"
                      title="Enter a Google Drive file link, such as drive.google.com/file/d/FILE_ID/view."
                      maxLength={2048}
                      required
                      disabled={isSubmitting}
                    />
                    <span className="registration-field-hint">Make sure the Drive link is public or shared with anyone who has the link.</span>
                  </label>
                </section>
              )}
              {validationErrors.length > 0 && (
                <div className="registration-validation-summary" role="alert" aria-live="polite">
                  <p>Please fix the following fields:</p>
                  <ul>
                    {validationErrors.map((error, index) => <li key={`${index}-${error}`}>{error}</li>)}
                  </ul>
                </div>
              )}
              {submitError && <p className="registration-error" role="alert">{submitError}</p>}
              <button className="submit-button registration-next-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving registration…' : 'Submit registration'}
              </button>
            </form>
          )}
        </section>
      ) : pageEvent ? (
        <section
          className={`competition-page competition-page--${pageEvent.theme}`}
          style={{ '--event-accent': pageEvent.theme === 'blue' ? '#338cff' : '#f04432' }}
        >
          <button className="back-to-events" type="button" onClick={returnToEvents}>
            <span aria-hidden="true">←</span> All events
          </button>
          <div className="competition-page-heading">
            <p className="eyebrow">{pageEvent.category} · AEA 2027</p>
            <h2>{pageEvent.title}</h2>
            <h1>Choose your competition</h1>
            <p className="competition-page-subtitle">Select a pack, tear it open, and pull out the event cards.</p>
            {pageEvent.id === 'zakara-27' && (
              <p className="competition-benefit-note">Refreshments and lunch will be provided.</p>
            )}
          </div>

          {expandedCompetitionType && (
            <button
              className="back-to-packs"
              type="button"
              onClick={() => {
                setExpandedCompetitionType(null)
                setFlippedCompetitionId(null)
              }}
            >
              <span aria-hidden="true">←</span> Back to packs
            </button>
          )}

          <div className={`competition-type-list${expandedCompetitionType ? ' is-opening' : ''}`}>
            {activeCompetitionGroups.map((group, index) => {
              const isSelectedPack = expandedCompetitionType === group.id
              const isOtherPackAway = Boolean(expandedCompetitionType) && !isSelectedPack
              return (
                <button
                  className={`competition-type-card pack-${index === 0 ? 'left' : 'right'}${isSelectedPack ? ' is-open' : ''}${isOtherPackAway ? ' is-away' : ''}`}
                  type="button"
                  key={group.id}
                  aria-expanded={isSelectedPack}
                  aria-controls={`competition-panel-${group.id}`}
                  onClick={() => setExpandedCompetitionType(group.id)}
                  onPointerMove={(pointerEvent) => {
                    if (pointerEvent.pointerType === 'touch' || expandedCompetitionType) return
                    const bounds = pointerEvent.currentTarget.getBoundingClientRect()
                    const horizontal = (pointerEvent.clientX - bounds.left) / bounds.width - 0.5
                    const vertical = (pointerEvent.clientY - bounds.top) / bounds.height - 0.5
                    pointerEvent.currentTarget.style.setProperty('--pack-tilt-x', `${horizontal * 8}deg`)
                    pointerEvent.currentTarget.style.setProperty('--pack-tilt-y', `${vertical * -6}deg`)
                  }}
                  onPointerLeave={(pointerEvent) => {
                    pointerEvent.currentTarget.style.setProperty('--pack-tilt-x', '0deg')
                    pointerEvent.currentTarget.style.setProperty('--pack-tilt-y', '0deg')
                  }}
                >
                  <span className="competition-pack-art" aria-hidden="true">
                    <img src={pageEvent.hoverArt} alt="" />
                    <span className="competition-pack-art-label">{pageEvent.title} · 2027</span>
                  </span>
                  <span className="competition-pack-flap" aria-hidden="true">
                    <strong>AEA · RACE SEASON</strong>
                    <small>TEAR HERE</small>
                  </span>
                  <span className="competition-pack-tearline" aria-hidden="true" />
                  <span className="competition-type-copy">
                    <span className="competition-type-index">EVENT PACK · 0{index + 1}</span>
                    <strong>{group.title}</strong>
                    <small>{group.competitions.length} events inside</small>
                  </span>
                </button>
              )
            })}
          </div>

          {activeCompetitionGroups.map((group) => expandedCompetitionType === group.id && (
            <section
              className={`competition-panel competition-panel--${group.id}`}
              id={`competition-panel-${group.id}`}
              key={group.id}
              aria-label={group.title}
            >
              {group.competitions.map((competition, index) => {
                const competitionId = `${pageEvent.id}-${group.id}-${index}`
                const isFlipped = flippedCompetitionId === competitionId
                return (
                  <article
                    className={`competition-event-card${isFlipped ? ' is-flipped' : ''}`}
                    style={{ animationDelay: `${1450 + index * 120}ms` }}
                    data-theme={pageEvent.theme}
                    key={competition.title}
                    tabIndex={0}
                    aria-label={`${competition.title}. Hover or press Enter to view details.`}
                    onClick={() => setFlippedCompetitionId((current) => current === competitionId ? null : competitionId)}
                    onMouseLeave={() => setFlippedCompetitionId((current) => current === competitionId ? null : current)}
                    onKeyDown={(keyEvent) => {
                      if (keyEvent.target === keyEvent.currentTarget && (keyEvent.key === 'Enter' || keyEvent.key === ' ')) {
                        keyEvent.preventDefault()
                        setFlippedCompetitionId((current) => current === competitionId ? null : competitionId)
                      }
                    }}
                  >
                    <div className="competition-card-inner">
                      <div className="competition-card-face competition-card-front">
                        <div className="competition-event-art">
                          <img src={competition.image} alt={`${competition.title} competition`} />
                          <span>{group.title}</span>
                        </div>
                        <div className="competition-card-front-copy">
                          <span className="competition-entry-index">EVENT {String(index + 1).padStart(2, '0')}</span>
                          <h2>{competition.title}</h2>
                          <span className="competition-flip-hint">Hover to reveal details <span aria-hidden="true">↻</span></span>
                        </div>
                      </div>
                      <div className="competition-card-face competition-card-back">
                        <span className="competition-entry-index">{group.title} · EVENT {String(index + 1).padStart(2, '0')}</span>
                        <h2>{competition.title}</h2>
                        <p>{competition.description}</p>
                        <button
                          className="submit-button competition-register-button"
                          type="button"
                          onClick={(clickEvent) => {
                            clickEvent.stopPropagation()
                            openRegistration({
                              ...pageEvent,
                              id: `${pageEvent.id}-${group.id}-${index + 1}`,
                              eventId: pageEvent.id,
                              title: competition.title,
                              competition: competition.title,
                            })
                          }}
                        >
                          {pageEvent.registrationOpen ? 'Register' : 'Developer access'}
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>
          ))}
        </section>
      ) : (
        <>
      <section className="hero-section">
        <div className="hero-copy-block">
          <p className="eyebrow"><span className="eyebrow-line" /> AEA 2027 Events</p>
          <h1><strong>Put your skills to the test</strong> and find out how well your knowledge holds up against real-world challenges.</h1>
          <p className="hero-copy">Two events. One starting grid. Find your next challenge and make it count.</p>
          <div className="hero-actions">
            <a className="hero-cta" href="#events">
              Explore the grid
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>
            <p className="hero-side-note"><strong>02</strong><span>EVENTS<br />ONE STARTING GRID</span></p>
          </div>
        </div>
        <div className="hero-stamp" aria-label="Two events, one season">
          <span>SEASON</span>
          <strong>27</strong>
          <small>FULL<br />THROTTLE</small>
        </div>
        <div className="hero-footer" aria-hidden="true">
          <span>ENGINEER</span><i /><span>COMPETE</span><i /><span>CREATE</span>
          <b>01 — 02 / 2027</b>
        </div>
      </section>

      <section className="event-list" id="events" aria-label="Upcoming events">
        <div className="section-heading">
          <h2><span />THE GRID</h2>
          <p>UPCOMING EVENTS <span> / </span> 02</p>
        </div>
        {events.map((event) => {
          return (
            <article
              className={`event-card event-card--${event.theme}`}
              key={event.id}
              tabIndex={0}
              aria-label={`${event.title} event card`}
              onMouseEnter={() => setHoveredEventId(event.id)}
              onMouseMove={(pointerEvent) => {
                const bounds = pointerEvent.currentTarget.getBoundingClientRect()
                const horizontal = Math.max(-1, Math.min(1, (pointerEvent.clientX - bounds.left) / bounds.width * 2 - 1))
                const vertical = Math.max(-1, Math.min(1, (pointerEvent.clientY - bounds.top) / bounds.height * 2 - 1))
                pointerEvent.currentTarget.style.setProperty('--tilt-x', `${-vertical * 1.2}deg`)
                pointerEvent.currentTarget.style.setProperty('--tilt-y', `${horizontal * 1.2}deg`)
                pointerEvent.currentTarget.style.setProperty('--shine-x', `${(horizontal + 1) * 50}%`)
                pointerEvent.currentTarget.style.setProperty('--shine-y', `${(vertical + 1) * 50}%`)
              }}
              onMouseLeave={(pointerEvent) => {
                setHoveredEventId(null)
                pointerEvent.currentTarget.style.setProperty('--tilt-x', '0deg')
                pointerEvent.currentTarget.style.setProperty('--tilt-y', '0deg')
                pointerEvent.currentTarget.style.setProperty('--shine-x', '50%')
                pointerEvent.currentTarget.style.setProperty('--shine-y', '50%')
              }}
              onFocus={() => setFocusedEventId(event.id)}
              onBlur={(focusEvent) => {
                if (!focusEvent.currentTarget.contains(focusEvent.relatedTarget)) {
                  setFocusedEventId(null)
                }
              }}
              onClick={() =>
                setSelectedBackgroundId((current) => current === event.id ? null : event.id)
              }
              onKeyDown={(keyEvent) => {
                if (keyEvent.target === keyEvent.currentTarget && (keyEvent.key === 'Enter' || keyEvent.key === ' ')) {
                  keyEvent.preventDefault()
                  setSelectedBackgroundId((current) => current === event.id ? null : event.id)
                }
              }}
            >
              <div className="card-nameplate">
                <div>
                  <span className="card-series">AEA · 2027 EVENT CARD</span>
                  <h2>{event.title}</h2>
                </div>
                <span className="card-number">{event.cardNumber}</span>
              </div>

              <div className="event-visual poster-visual">
                <span className="category-pill">{event.category}</span>
                <div className="date-badge">
                  <strong>{event.date.split(' ')[1]}</strong>
                  <span>{event.date.split(' ')[0]}</span>
                </div>
                <img className="event-poster" src={event.poster} alt={`${event.title} event poster`} />
                <span className="poster-index" aria-hidden="true">AEA / 2027</span>
              </div>

              <div className="event-details">
                <div className="event-type-row">
                  <span>EVENT PROFILE</span>
                  <span className="event-type-gem" aria-hidden="true" />
                </div>
                <p className="description">{event.description}</p>
                <div className="meta-row">
                  <span><CalendarIcon />{event.time}</span>
                  <span><PinIcon />{event.location}</span>
                </div>
                <div className="card-footer">
                  <p className={`price${event.registrationOpen ? '' : ' price--closed'}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {event.registrationOpen ? event.price : 'Registration locked'}
                  </p>
                  <button
                    className="view-button view-button--bottom"
                    type="button"
                    onClick={(clickEvent) => {
                      clickEvent.stopPropagation()
                      openEventDetails(event)
                    }}
                  >
                    View event
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </section>
        </>
      )}

      {!showErrorPage && (
      <footer className="credits-section" aria-labelledby="credits-heading">
        <div className="section-heading credits-heading">
          <h2 id="credits-heading"><span />CREDITS</h2>
          <p>WITH THANKS <span>/</span> 03</p>
        </div>
        <div className="credits-grid">
          <article className="credit-card">
            <img className="credit-logo" src="/events/ry.jpg" alt="RYNIX logo" />
            <span className="credit-role">COMPANY</span>
            <h3>RYNIX</h3>
            <div className="credit-links">
              <a href="mailto:tnwebrats@gmail.com">Email</a>
            </div>
          </article>
          <article className="credit-card">
            <img className="credit-logo" src="/events/ratty.png" alt="ABIJITH K A logo" />
            <span className="credit-role">FOUNDER</span>
            <h3>ABIJITH K A</h3>
            <div className="credit-links">
              <a href="https://www.linkedin.com/in/abijith-k-a-3a858737b?utm_source=share_via&utm_content=profile&utm_medium=member_ios" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="https://www.instagram.com/mr_ratty_?hvrq=anR0a2gwMXVsZmhu&utm_source=qr" target="_blank" rel="noreferrer">Instagram</a>
              <a href="mailto:abijithka2007@gmail.com">Email</a>
            </div>
          </article>
          <article className="credit-card">
            <img className="credit-logo" src="/events/wavewalker.jpeg" alt="SURIYA K S logo" />
            <span className="credit-role">CO-FOUNDER</span>
            <h3>SURIYA K S</h3>
            <div className="credit-links">
              <a href="https://www.linkedin.com/in/suriya-k-s-0b7490234?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="mailto:suriyakssuriya@gmail.com">Email</a>
            </div>
          </article>
        </div>
      </footer>
      )}

    </main>
  )
}

export default App
