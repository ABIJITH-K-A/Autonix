import { useEffect, useState } from 'react'
import './App.css'

const events = [
  {
    id: 'zakara-2t',
    cardNumber: 'NO. 01',
    title: 'ZAKARA 2T',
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

function App() {
  const [activeEvent, setActiveEvent] = useState(null)
  const [modalMode, setModalMode] = useState('register')
  const [hoveredEventId, setHoveredEventId] = useState(null)
  const [focusedEventId, setFocusedEventId] = useState(null)
  const [selectedBackgroundId, setSelectedBackgroundId] = useState(null)
  const [registeredIds, setRegisteredIds] = useState([])
  const [submitted, setSubmitted] = useState(false)
  const activeBackgroundId = hoveredEventId || focusedEventId || selectedBackgroundId
  const activeBackgroundEvent = events.find((event) => event.id === activeBackgroundId)

  useEffect(() => {
    document.body.style.overflow = activeEvent ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeEvent])

  function openRegistration(event) {
    setSubmitted(false)
    setModalMode('register')
    setActiveEvent(event)
  }

  function openEventDetails(event) {
    setModalMode('details')
    setActiveEvent(event)
  }

  function closeRegistration() {
    setActiveEvent(null)
    setModalMode('register')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setRegisteredIds((current) =>
      current.includes(activeEvent.id) ? current : [...current, activeEvent.id],
    )
    setSubmitted(true)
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

      <section className="hero-section">
        <div className="hero-copy-block">
          <p className="eyebrow"><span className="eyebrow-line" /> AEA · AUTOMOBILE ENGINEERING ASSOCIATION</p>
          <h1>PUT YOUR SKILLS TO THE TEST</h1>
          <p className="hero-copy">AND FIND OUT HOW WELL YOUR KNOWLEDGE HOLDS UP AGAINST REAL-WORLD CHALLENGES.</p>
        </div>
        <div className="hero-stamp" aria-label="Two events, one season">
          <span>2027</span>
          <strong>02</strong>
          <small>EVENTS<br />ON THE GRID</small>
        </div>
      </section>

      <section className="event-list" aria-label="Upcoming events">
        <div className="section-heading">
          <h2><span />THE GRID</h2>
          <p>UPCOMING EVENTS <span> / </span> 02</p>
        </div>
        {events.map((event) => {
          const isRegistered = registeredIds.includes(event.id)
          return (
            <article
              className={`event-card event-card--${event.theme}`}
              key={event.id}
              tabIndex={0}
              aria-label={`${event.title} event card`}
              onMouseEnter={() => setHoveredEventId(event.id)}
              onMouseLeave={() => setHoveredEventId(null)}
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
                <button
                  className="view-button"
                  type="button"
                  onClick={(clickEvent) => {
                    clickEvent.stopPropagation()
                    openEventDetails(event)
                  }}
                >
                  View event
                </button>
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
                    className={isRegistered ? 'register-button registered' : 'register-button'}
                    type="button"
                    onClick={(clickEvent) => {
                      clickEvent.stopPropagation()
                      openRegistration(event)
                    }}
                  >
                    {isRegistered ? 'Registered' : 'Register'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </section>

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
            <img className="credit-logo" src="/events/ratty.png" alt="Ratty logo" />
            <span className="credit-role">FOUNDER</span>
            <h3>Ratty</h3>
            <div className="credit-links">
              <a href="https://www.linkedin.com/in/abijith-k-a-3a858737b?utm_source=share_via&utm_content=profile&utm_medium=member_ios" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="https://www.instagram.com/mr_ratty_?hvrq=anR0a2gwMXVsZmhu&utm_source=qr" target="_blank" rel="noreferrer">Instagram</a>
              <a href="mailto:abijithka2007@gmail.com">Email</a>
            </div>
          </article>
          <article className="credit-card">
            <img className="credit-logo" src="/events/ww.jpeg" alt="WaveWalker logo" />
            <span className="credit-role">CO-FOUNDER</span>
            <h3>WaveWalker</h3>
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

                <form onSubmit={handleSubmit}>
                  <label>
                    Full name
                    <input name="name" type="text" placeholder="Enter your name" required />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" placeholder="you@example.com" required />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" type="tel" placeholder="+91 98765 43210" required />
                  </label>
                  <button className="submit-button" type="submit">
                    Confirm registration · {activeEvent.price}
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
