import { useEffect, useState } from 'react'
import './App.css'

const events = [
  {
    id: 'zakara-2t',
    cardNumber: 'NO. 01',
    title: 'ZAKARA 27',
    category: 'National Symposium',
    theme: 'blue',
    date: 'FEB 20',
    time: '9:30 AM',
    location: 'Automobile Department',
    description: 'A national-level technical symposium to accelerate, compete, and innovate.',
    price: 'Registration open',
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
  const routeMatch = window.location.pathname.match(/^\/events\/([^/]+)\/?$/)
  return routeMatch && events.some((event) => event.id === routeMatch[1]) ? routeMatch[1] : null
}

function emptyParticipant() {
  return { name: '', college: '', collegeId: '', personalId: '', mobile: '' }
}

function App() {
  const [activeEvent, setActiveEvent] = useState(null)
  const [modalMode, setModalMode] = useState('register')
  const [pageEventId, setPageEventId] = useState(getRouteEventId)
  const [expandedCompetitionType, setExpandedCompetitionType] = useState(null)
  const [flippedCompetitionId, setFlippedCompetitionId] = useState(null)
  const [registrationEvent, setRegistrationEvent] = useState(null)
  const [registrationStep, setRegistrationStep] = useState(1)
  const [teamSize, setTeamSize] = useState(3)
  const [teamName, setTeamName] = useState('')
  const [participants, setParticipants] = useState(() => Array.from({ length: 3 }, emptyParticipant))
  const [registrationErrors, setRegistrationErrors] = useState({})
  const [hoveredEventId, setHoveredEventId] = useState(null)
  const [focusedEventId, setFocusedEventId] = useState(null)
  const [selectedBackgroundId, setSelectedBackgroundId] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const activeBackgroundId = hoveredEventId || focusedEventId || selectedBackgroundId || pageEventId
  const activeBackgroundEvent = events.find((event) => event.id === activeBackgroundId)
  const pageEvent = events.find((event) => event.id === pageEventId)
  const activeCompetitionGroups = pageEvent?.id === 'zakara-2t' ? zakaraCompetitionGroups : competitionGroups

  useEffect(() => {
    document.body.style.overflow = activeEvent ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeEvent])

  useEffect(() => {
    function syncRoute() {
      const routeEventId = getRouteEventId()
      setPageEventId(routeEventId)
      setSelectedBackgroundId(routeEventId)
      setExpandedCompetitionType(null)
      setFlippedCompetitionId(null)
    }

    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  function openRegistration(event) {
    if ((event.eventId || event.id) === 'zakara-2t') {
      setRegistrationEvent(event)
      setRegistrationStep(1)
      setTeamSize(3)
      setTeamName('')
      setParticipants(Array.from({ length: 3 }, emptyParticipant))
      setRegistrationErrors({})
      setSubmitted(false)
      setSubmitError('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setSubmitted(false)
    setSubmitError('')
    setModalMode('register')
    setActiveEvent(event)
  }

  function openEventDetails(event) {
    if (event.id === 'autonix-2027' || event.id === 'zakara-2t') {
      window.history.pushState({}, '', `/events/${event.id}`)
      setPageEventId(event.id)
      setSelectedBackgroundId(event.id)
      setExpandedCompetitionType(null)
      setFlippedCompetitionId(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setModalMode('details')
    setActiveEvent(event)
  }

  function returnToEvents() {
    window.history.pushState({}, '', '/')
    setPageEventId(null)
    setSelectedBackgroundId(null)
    setExpandedCompetitionType(null)
    setFlippedCompetitionId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function closeRegistration() {
    setActiveEvent(null)
    setModalMode('register')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')

    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: activeEvent.eventId || activeEvent.id,
          competition: activeEvent.competition || '',
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone'),
        }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'We could not save your registration. Please try again.')
      }

      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'We could not save your registration. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function resizeTeam(nextSize) {
    setTeamSize(nextSize)
    setParticipants((current) => Array.from(
      { length: nextSize },
      (_, index) => current[index] || emptyParticipant(),
    ))
  }

  function updateParticipant(index, field, value) {
    setParticipants((current) => current.map((participant, memberIndex) => (
      memberIndex === index ? { ...participant, [field]: value } : participant
    )))
    setRegistrationErrors((current) => {
      const next = { ...current }
      delete next[`${index}.${field}`]
      return next
    })
  }

  async function submitTeamRegistration() {
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: registrationEvent.eventId || 'zakara-2t',
          competition: registrationEvent.competition || registrationEvent.title,
          teamName,
          teamSize,
          participants: participants.slice(0, teamSize),
        }),
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'We could not save your registration. Please try again.')
      }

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
        <div className="header-logo-slot">
          <img className="header-logo header-logo-left" src="/events/l2.png" alt="I-GAUGE logo" />
        </div>
        <img className="header-logo header-logo-center" src="/events/kec.png" alt="Kongu Engineering College logo" />
        <div className="header-logo-slot">
          <img className="header-logo header-logo-right" src="/events/l1.png" alt="AEA logo" />
        </div>
      </header>

      {registrationEvent ? (
        <section
          className={`registration-page registration-page--${pageEvent?.theme || 'blue'}`}
          style={{ '--event-accent': '#338cff' }}
        >
          <button
            className="back-to-events registration-back-button"
            type="button"
            onClick={() => {
              setRegistrationEvent(null)
              setExpandedCompetitionType(null)
              setFlippedCompetitionId(null)
            }}
          >
            <span aria-hidden="true">←</span> Back to competitions
          </button>
          <header className="registration-page-heading">
            <p className="eyebrow">ZAKARA 27 · TEAM REGISTRATION</p>
            <h1>{registrationEvent.title}</h1>
            <p>Complete each step to register your team.</p>
          </header>

          {submitted ? (
            <section className="registration-step-panel success-state" role="status">
              <div className="success-icon" aria-hidden="true">✓</div>
              <p className="eyebrow">REGISTRATION SAVED</p>
              <h2>Team details received</h2>
              <p>Your registration for <strong>{registrationEvent.title}</strong> was saved. Payment is not verified by this form.</p>
              <button
                className="submit-button registration-next-button"
                type="button"
                onClick={() => {
                  setRegistrationEvent(null)
                  setExpandedCompetitionType(null)
                  setFlippedCompetitionId(null)
                  setSubmitted(false)
                }}
              >
                Back to competitions
              </button>
            </section>
          ) : (
            <>
          <nav className="registration-stepper" aria-label="Registration progress">
            {['Team size', 'Team name', 'Team details', 'Review', 'Payment'].map((stepLabel, index) => {
              const stepNumber = index + 1
              const isComplete = stepNumber < registrationStep
              const isCurrent = stepNumber === registrationStep
              return (
                <button
                  className={`registration-step${isCurrent ? ' is-current' : ''}${isComplete ? ' is-complete' : ''}`}
                  type="button"
                  key={stepLabel}
                  disabled={stepNumber > registrationStep}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => stepNumber < registrationStep && setRegistrationStep(stepNumber)}
                >
                  <span>{stepNumber}</span>
                  <small>{stepLabel}</small>
                </button>
              )
            })}
          </nav>

          {registrationStep === 1 && (
            <section className="registration-step-panel" aria-labelledby="team-size-title">
              <p className="eyebrow">STEP 01</p>
              <h2 id="team-size-title">How many members are registering?</h2>
              <p className="registration-step-intro">Choose a team of 3 or 4 participants. The team lead is included in this number.</p>
              <div className="team-size-options">
                {[3, 4].map((size) => (
                  <button
                    className={`team-size-option${teamSize === size ? ' is-selected' : ''}`}
                    type="button"
                    key={size}
                    aria-pressed={teamSize === size}
                    onClick={() => resizeTeam(size)}
                  >
                    <strong>{size}</strong>
                    <span>{size === 3 ? 'Team lead + 2 members' : 'Team lead + 3 members'}</span>
                  </button>
                ))}
              </div>
              <button className="submit-button registration-next-button" type="button" onClick={() => setRegistrationStep(2)}>
                Continue to team name
              </button>
            </section>
          )}

          {registrationStep === 2 && (
            <form
              className="registration-step-panel registration-team-name-form"
              noValidate
              onSubmit={(formEvent) => {
                formEvent.preventDefault()
                if (!teamName.trim()) {
                  setRegistrationErrors((current) => ({ ...current, teamName: 'Please enter a team name.' }))
                  return
                }
                setRegistrationErrors((current) => {
                  const next = { ...current }
                  delete next.teamName
                  return next
                })
                setRegistrationStep(3)
              }}
            >
              <p className="eyebrow">STEP 02</p>
              <h2>Name your team</h2>
              <div className="registration-review-event">
                <span>Selected competition</span>
                <strong>{registrationEvent.title}</strong>
              </div>
              <label className="registration-team-name-label">
                Team name
                <input
                  className={`registration-input${registrationErrors.teamName ? ' is-invalid' : ''}`}
                  type="text"
                  value={teamName}
                  aria-invalid={Boolean(registrationErrors.teamName)}
                  aria-describedby={registrationErrors.teamName ? 'team-name-error' : undefined}
                  onChange={(inputEvent) => {
                    setTeamName(inputEvent.target.value)
                    if (inputEvent.target.value.trim()) {
                      setRegistrationErrors((current) => {
                        const next = { ...current }
                        delete next.teamName
                        return next
                      })
                    }
                  }}
                />
                {registrationErrors.teamName && <small className="registration-field-error" id="team-name-error" role="alert">{registrationErrors.teamName}</small>}
              </label>
              <button className="submit-button registration-next-button" type="submit">Continue to team details</button>
            </form>
          )}

          {registrationStep === 3 && (
            <form
              className="registration-step-panel registration-member-form"
              noValidate
              onSubmit={(formEvent) => {
                formEvent.preventDefault()
                const nextErrors = {}
                const fieldLabels = {
                  name: 'name',
                  college: 'college',
                  collegeId: 'college ID',
                  personalId: 'personal ID',
                  mobile: 'mobile number',
                }
                participants.slice(0, teamSize).forEach((participant, index) => {
                  Object.entries(fieldLabels).forEach(([field, label]) => {
                    if (!participant[field].trim()) nextErrors[`${index}.${field}`] = `Please enter the ${label}.`
                  })
                })
                setRegistrationErrors(nextErrors)
                if (Object.keys(nextErrors).length === 0) setRegistrationStep(4)
              }}
            >
              <p className="eyebrow">STEP 03</p>
              <h2>Enter your team details</h2>
              <p className="registration-step-intro">Add the team lead first, followed by each team member.</p>
              <div className="registration-member-list">
                {participants.slice(0, teamSize).map((participant, index) => (
                  <fieldset className="registration-member-card" key={index}>
                    <legend>{index === 0 ? 'Team lead' : `Team member ${index}`}</legend>
                    <label>
                      Name
                      <input className={`registration-input${registrationErrors[`${index}.name`] ? ' is-invalid' : ''}`} type="text" value={participant.name} aria-invalid={Boolean(registrationErrors[`${index}.name`])} aria-describedby={registrationErrors[`${index}.name`] ? `member-${index}-name-error` : undefined} onChange={(inputEvent) => updateParticipant(index, 'name', inputEvent.target.value)} />
                      {registrationErrors[`${index}.name`] && <small className="registration-field-error" id={`member-${index}-name-error`} role="alert">{registrationErrors[`${index}.name`]}</small>}
                    </label>
                    <label>
                      College
                      <input className={`registration-input${registrationErrors[`${index}.college`] ? ' is-invalid' : ''}`} type="text" value={participant.college} aria-invalid={Boolean(registrationErrors[`${index}.college`])} aria-describedby={registrationErrors[`${index}.college`] ? `member-${index}-college-error` : undefined} onChange={(inputEvent) => updateParticipant(index, 'college', inputEvent.target.value)} />
                      {registrationErrors[`${index}.college`] && <small className="registration-field-error" id={`member-${index}-college-error`} role="alert">{registrationErrors[`${index}.college`]}</small>}
                    </label>
                    <label>
                      College ID
                      <input className={`registration-input${registrationErrors[`${index}.collegeId`] ? ' is-invalid' : ''}`} type="text" value={participant.collegeId} aria-invalid={Boolean(registrationErrors[`${index}.collegeId`])} aria-describedby={registrationErrors[`${index}.collegeId`] ? `member-${index}-collegeId-error` : undefined} onChange={(inputEvent) => updateParticipant(index, 'collegeId', inputEvent.target.value)} />
                      {registrationErrors[`${index}.collegeId`] && <small className="registration-field-error" id={`member-${index}-collegeId-error`} role="alert">{registrationErrors[`${index}.collegeId`]}</small>}
                    </label>
                    <label>
                      Personal ID
                      <input className={`registration-input${registrationErrors[`${index}.personalId`] ? ' is-invalid' : ''}`} type="text" value={participant.personalId} aria-invalid={Boolean(registrationErrors[`${index}.personalId`])} aria-describedby={registrationErrors[`${index}.personalId`] ? `member-${index}-personalId-error` : undefined} onChange={(inputEvent) => updateParticipant(index, 'personalId', inputEvent.target.value)} />
                      {registrationErrors[`${index}.personalId`] && <small className="registration-field-error" id={`member-${index}-personalId-error`} role="alert">{registrationErrors[`${index}.personalId`]}</small>}
                    </label>
                    <label>
                      Mobile No.
                      <input className={`registration-input${registrationErrors[`${index}.mobile`] ? ' is-invalid' : ''}`} type="tel" inputMode="tel" value={participant.mobile} aria-invalid={Boolean(registrationErrors[`${index}.mobile`])} aria-describedby={registrationErrors[`${index}.mobile`] ? `member-${index}-mobile-error` : undefined} onChange={(inputEvent) => updateParticipant(index, 'mobile', inputEvent.target.value)} />
                      {registrationErrors[`${index}.mobile`] && <small className="registration-field-error" id={`member-${index}-mobile-error`} role="alert">{registrationErrors[`${index}.mobile`]}</small>}
                    </label>
                  </fieldset>
                ))}
              </div>
              <button className="submit-button registration-next-button" type="submit">Review registration</button>
            </form>
          )}

          {registrationStep === 4 && (
            <section className="registration-step-panel" aria-labelledby="registration-review-title">
              <p className="eyebrow">STEP 04</p>
              <h2 id="registration-review-title">Review your registration</h2>
              <div className="registration-review-event">
                <span>Selected competition</span>
                <strong>{registrationEvent.title}</strong>
                <small>Team: {teamName}</small>
                <small>{teamSize} participants · Team lead included</small>
              </div>
              <div className="registration-review-members">
                {participants.slice(0, teamSize).map((participant, index) => (
                  <article className="registration-review-member" key={index}>
                    <h3>{index === 0 ? 'Team lead' : `Team member ${index}`}</h3>
                    <dl>
                      <div><dt>Name</dt><dd>{participant.name}</dd></div>
                      <div><dt>College</dt><dd>{participant.college}</dd></div>
                      <div><dt>College ID</dt><dd>{participant.collegeId}</dd></div>
                      <div><dt>Personal ID</dt><dd>{participant.personalId}</dd></div>
                      <div><dt>Mobile No.</dt><dd>{participant.mobile}</dd></div>
                    </dl>
                  </article>
                ))}
              </div>
              <div className="registration-fee-row"><span>Team registration fee</span><strong>₹200</strong></div>
              <button className="submit-button registration-next-button" type="button" onClick={() => setRegistrationStep(5)}>
                Confirm and continue to payment
              </button>
            </section>
          )}

          {registrationStep === 5 && (
            <section className="registration-step-panel payment-step-panel" aria-labelledby="payment-step-title">
              <p className="eyebrow">STEP 05</p>
              <h2 id="payment-step-title">Complete your payment</h2>
              <p className="registration-step-intro">Pay the team registration fee of <strong>₹200</strong>.</p>
              <div className="payment-qr-placeholder" role="img" aria-label="Blank QR code placeholder" />
              <p className="payment-placeholder-caption">QR code placeholder</p>
              <ol className="payment-instructions">
                <li>Scan the QR code with your payment app.</li>
                <li>Complete the ₹200 team payment and save a screenshot.</li>
                <li>The payment screenshot upload link will be added here.</li>
              </ol>
              {submitError && <p className="registration-error" role="alert">{submitError}</p>}
              <button
                className="submit-button registration-next-button"
                type="button"
                onClick={submitTeamRegistration}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving registration…' : 'Submit team registration'}
              </button>
            </section>
          )}
            </>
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
            <p>Select a pack, tear it open, and pull out the event cards.</p>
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
                          Register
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
          <p className="eyebrow"><span className="eyebrow-line" /> AEA · 2027 RACE SEASON</p>
          <h1>Built for the<br /><span>fast lane.</span></h1>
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
                  <p className="price"><span className="status-dot" />{event.price}</p>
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
            <img className="credit-logo" src="/events/ww.jpeg" alt="SURIYA K S logo" />
            <span className="credit-role">CO-FOUNDER</span>
            <h3>SURIYA K S</h3>
            <div className="credit-links">
              <a href="https://www.linkedin.com/in/suriya-k-s-0b7490234?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="mailto:suriyakssuriya@gmail.com">Email</a>
            </div>
          </article>
        </div>
      </footer>

      {activeEvent && (
        <div className="modal-backdrop" role="presentation" onMouseDown={closeRegistration}>
          <section
            className="registration-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="close-button" type="button" onClick={closeRegistration} aria-label="Close">
              ×
            </button>

            {submitted ? (
              <div className="success-state">
                <div className="success-icon" aria-hidden="true">✓</div>
                <p className="eyebrow">REGISTRATION COMPLETE</p>
                <h2 id="registration-title">You’re on the list!</h2>
                <p>
                  Your spot for <strong>{activeEvent.title}</strong> is confirmed.
                </p>
                <button className="submit-button" type="button" onClick={closeRegistration}>
                  Done
                </button>
              </div>
            ) : modalMode === 'details' ? (
              <div className="event-detail-view">
                <p className="eyebrow">AEA · EVENT PROFILE</p>
                <h2 id="registration-title">{activeEvent.title}</h2>
                <p className="sheet-meta">{activeEvent.category} · {activeEvent.date}</p>
                <p className="detail-description">{activeEvent.description}</p>
                <div className="detail-facts">
                  <span><CalendarIcon />{activeEvent.time}</span>
                  <span><PinIcon />{activeEvent.location}</span>
                </div>
                <button className="submit-button" type="button" onClick={() => openRegistration(activeEvent)}>
                  Register · {activeEvent.price}
                </button>
              </div>
            ) : (
              <>
                <p className="eyebrow">REGISTER FOR</p>
                <h2 id="registration-title">{activeEvent.title}</h2>
                <p className="sheet-meta">{activeEvent.date} · {activeEvent.time}</p>

                <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
                  <label>
                    Full name
                    <input name="name" type="text" placeholder="Enter your name" autoComplete="name" maxLength={120} required disabled={isSubmitting} />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required disabled={isSubmitting} />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" type="tel" placeholder="+91 98765 43210" autoComplete="tel" maxLength={32} required disabled={isSubmitting} />
                  </label>
                  {submitError && <p className="registration-error" role="alert">{submitError}</p>}
                  <button className="submit-button" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving registration…' : `Confirm registration · ${activeEvent.price}`}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

export default App
