import { useEffect, useState } from 'react'
import './App.css'

const events = [
  {
    id: 'zakara-2t',
    title: 'ZAKARA 2T',
    category: 'National Symposium',
    date: 'FEB 20',
    time: '9:30 AM',
    location: 'Automobile Department',
    description: 'A national-level technical symposium to accelerate, compete, and innovate.',
    price: 'Registration open',
    poster: '/events/ZAKARA%E2%80%9927%20Neon%20Racing%20Poster.png',
  },
  {
    id: 'autonix-2027',
    title: 'AUTONIX 2027',
    category: 'Intra College Symposium',
    date: 'JAN 30',
    time: '9:30 AM',
    location: 'Automobile Department',
    description: 'An intra-college technical and non-technical symposium for future innovators.',
    price: 'Registration open',
    poster: '/events/AUTONIX%202027%20Racing%20Championship.png',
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

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  )
}

function App() {
  const [activeEvent, setActiveEvent] = useState(null)
  const [registeredIds, setRegisteredIds] = useState([])
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    document.body.style.overflow = activeEvent ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [activeEvent])

  function openRegistration(event) {
    setSubmitted(false)
    setActiveEvent(event)
  }

  function closeRegistration() {
    setActiveEvent(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setRegisteredIds((current) =>
      current.includes(activeEvent.id) ? current : [...current, activeEvent.id],
    )
    setSubmitted(true)
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="AEA events home">
          <span className="brand-mark" aria-hidden="true">A</span>
          <span>AEA Events</span>
        </a>
        <button className="profile-button" type="button" aria-label="Open profile">
          <UserIcon />
        </button>
      </header>

      <section className="hero-section">
        <p className="eyebrow">UPCOMING EVENTS</p>
        <h1>Find your next experience</h1>
        <p className="hero-copy">Discover and register for what is happening near you.</p>
      </section>

      <section className="event-list" aria-label="Upcoming events">
        {events.map((event) => {
          const isRegistered = registeredIds.includes(event.id)

          return (
            <article className="event-card" key={event.id}>
              <div className="event-visual poster-visual">
                <span className="category-pill">{event.category}</span>
                <div className="date-badge">
                  <strong>{event.date.split(' ')[1]}</strong>
                  <span>{event.date.split(' ')[0]}</span>
                </div>
                <img className="event-poster" src={event.poster} alt={`${event.title} event poster`} />
              </div>

              <div className="event-details">
                <h2>{event.title}</h2>
                <p className="description">{event.description}</p>
                <div className="meta-row">
                  <span><CalendarIcon />{event.time}</span>
                  <span><PinIcon />{event.location}</span>
                </div>
                <div className="card-footer">
                  <p className="price"><span>Status</span> {event.price}</p>
                  <button
                    className={isRegistered ? 'register-button registered' : 'register-button'}
                    type="button"
                    onClick={() => openRegistration(event)}
                  >
                    {isRegistered ? 'Registered' : 'Register'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </section>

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
