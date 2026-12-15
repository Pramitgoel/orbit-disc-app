import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const examplePeople = [
  {
    id: 'maya',
    name: 'Maya Chen',
    major: 'Economics + Data Science',
    initials: 'MC',
    year: 'NORTHWESTERN · 2029',
    interests: ['Coffee', 'Music'],
  },
  {
    id: 'jordan',
    name: 'Jordan Lee',
    major: 'Computer Science',
    initials: 'JL',
    year: 'NORTHWESTERN · 2027',
    interests: ['Figma', 'Music'],
  },
]

function Assignment3NavBar() {
  return (
    <header className="site-header">
      <Link className="brand" to="/assignment-3" aria-label="Orbit home">
        Orbit <span className="brand-mark" aria-hidden="true" />
      </Link>

      <nav className="main-nav" aria-label="Assignment 3 navigation">
        <Link className="active" to="/assignment-3">Home</Link>
        <Link to="/discover">Discover</Link>
      </nav>
    </header>
  )
}

function ExampleProfileCard({ person, cardClass, saved, onSave }) {
  const saveLabel = saved
    ? `Remove ${person.name} from saved profiles`
    : `Save ${person.name}`

  function handleSaveClick() {
    onSave(person.id)
  }

  return (
    <article className={`orbit-card ${cardClass} assignment3-profile-card`}>
      <div className="orbit-card-top">
        <small>{person.year}</small>
        <strong>{person.initials}</strong>
      </div>

      <button
        className={`assignment3-save ${saved ? 'saved' : ''}`}
        onClick={handleSaveClick}
        aria-label={saveLabel}
      >
        {saved ? '★' : '☆'}
      </button>

      <div className="orbit-card-info">
        <b>{person.name}</b>
        <span>{person.major}</span>
        <div>
          {person.interests.map((interest) => (
            <i key={interest}>{interest}</i>
          ))}
        </div>
      </div>
    </article>
  )
}

function StepsSection() {
  return (
    <section className="steps" id="assignment3-people" aria-labelledby="steps-title">
      <h2 id="steps-title">A new connection in three small steps.</h2>

      <div className="step-grid">
        <article>
          <span>01</span>
          <h3>Show a little of you.</h3>
          <p>Add your interests, major, and what you are interested in doing.</p>
        </article>

        <article>
          <span>02</span>
          <h3>Find your people.</h3>
          <p>Explore Wildcats who share your interests, passions, and hobbies.</p>
        </article>

        <article>
          <span>03</span>
          <h3>Make the first move.</h3>
          <p>Start with a coffee, a study session, or a simple hello.</p>
        </article>
      </div>
    </section>
  )
}

function Assignment3Footer() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="brand footer-brand" to="/assignment-3">
          Orbit <span className="brand-mark" aria-hidden="true" />
        </Link>
        <p>A little closer to your people.</p>
      </div>

      <p>
        Made for the Northwestern community
        <br />
        DISC · Assignment 3 · Evanston, IL
      </p>

      <nav aria-label="Footer navigation">
        <Link to="/assignment-3">Home</Link>
        <Link to="/discover">Discover</Link>
      </nav>
    </footer>
  )
}

export default function Assignment3Page() {
  const [savedPeople, setSavedPeople] = useState(() => {
    const oldSavedPeople = localStorage.getItem('orbit-assignment-3-saved')

    if (oldSavedPeople) {
      return JSON.parse(oldSavedPeople)
    }

    return []
  })

  useEffect(() => {
    localStorage.setItem(
      'orbit-assignment-3-saved',
      JSON.stringify(savedPeople),
    )
    console.log('Saved example profiles:', savedPeople)
  }, [savedPeople])

  function savePerson(personId) {
    const alreadySaved = savedPeople.includes(personId)

    if (alreadySaved) {
      const peopleAfterRemovingOne = savedPeople.filter((id) => id !== personId)
      setSavedPeople(peopleAfterRemovingOne)
    } else {
      const peopleAfterAddingOne = [...savedPeople, personId]
      setSavedPeople(peopleAfterAddingOne)
    }
  }

  return (
    <div className="assignment3-page landing-page" id="assignment3-home">
      <Assignment3NavBar />

      <main>
        <section className="landing-hero" aria-labelledby="assignment3-title">
          <div className="landing-copy">
            <p className="eyebrow">NORTHWESTERN · DISC</p>
            <h1 id="assignment3-title">
              Your campus is bigger than your <em>circle.</em>
            </h1>
            <p className="hero-copy">
              Your next connection could be closer than you think.
            </p>
            <Link className="primary-button" to="/discover">
              Find your people
            </Link>
            <p className="micro-copy">
              <span aria-hidden="true">✳</span>
              Same campus. New connections. All Wildcats welcome.
            </p>
          </div>

          <div className="orbit-cards" aria-label="Example Orbit profile cards">
            <img
              className="orbit-photo orbit-photo-one"
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=500&q=80"
              alt="A group of college students spending time together in a library"
            />
            <img
              className="orbit-photo orbit-photo-two"
              src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=500&q=80"
              alt="Rows of bookshelves inside a university library"
            />

            <div className="orbit-ring orbit-ring-one" aria-hidden="true" />
            <div className="orbit-ring orbit-ring-two" aria-hidden="true" />

            <ExampleProfileCard
              person={examplePeople[0]}
              cardClass="orbit-card-one"
              saved={savedPeople.includes(examplePeople[0].id)}
              onSave={savePerson}
            />
            <ExampleProfileCard
              person={examplePeople[1]}
              cardClass="orbit-card-two"
              saved={savedPeople.includes(examplePeople[1].id)}
              onSave={savePerson}
            />

            <span className="orbit-star" aria-hidden="true">✳</span>
            <span className="orbit-note">
              <span aria-hidden="true">✳</span>
              A coffee away from a new friend.
            </span>
          </div>
        </section>

        <StepsSection />
      </main>

      <Assignment3Footer />
    </div>
  )
}
