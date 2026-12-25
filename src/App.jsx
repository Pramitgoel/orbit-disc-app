import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import Assignment3Page from './Assignment3'
import { supabase } from './supabaseClient'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/users'
const PROFILE_API_URL = `${API_URL}/profiles`
const interestOptions = ['All', 'Music', 'Food', 'Fitness', 'Tech', 'Travel', 'Academics']
const interestChoices = [
  'Playlists', 'Concerts', 'Guitar', 'Piano', 'Music production',
  'Coffee', 'Cooking', 'Baking', 'Restaurants', 'Brunch',
  'Gym', 'Running', 'Sports', 'Volleyball', 'Yoga', 'Hiking',
  'Coding', 'Technology', 'Side projects',
  'Travel', 'Exploring Chicago', 'Study groups', 'Research', 'Volunteering',
]
const interestCategoryMap = {
  Music: ['Playlists', 'Concerts', 'Guitar', 'Piano', 'Music production'],
  Food: ['Coffee', 'Cooking', 'Baking', 'Restaurants', 'Brunch'],
  Fitness: ['Gym', 'Running', 'Sports', 'Volleyball', 'Yoga', 'Hiking'],
  Tech: ['Coding', 'Technology', 'Side projects'],
  Travel: ['Travel', 'Exploring Chicago'],
  Academics: ['Study groups', 'Research'],
}
const emptyProfile = {
  firstName: '',
  lastName: '',
  email: '',
  bio: '',
  major: '',
  graduationYear: '',
  availability: '',
  profilePictureUrl: '',
  interests: [],
}
function initialsFor(person) {
  return `${person.firstName?.[0] ?? ''}${person.lastName?.[0] ?? ''}`
}
function profileInterests(person) {
  const bio = person.bio?.trim() || ''
  const savedInterests = Array.isArray(person.interests) ? person.interests : []
  const match = bio.match(/(?:i like|i love|into|interested in)\s+(.+)/i)
  const writtenInterests = savedInterests.length
    ? savedInterests
    : match
    ? match[1]
      .replace(/[.!?]+$/, '')
      .split(',')
      .map((interest) => interest.trim())
      .filter(Boolean)
      .map((interest) => interest.charAt(0).toUpperCase() + interest.slice(1))
      : []
  const keywordGroups = {
    Music: ['music', 'playlist', 'guitar', 'song', 'concert', 'piano'],
    Food: ['coffee', 'cafe', 'café', 'food', 'bakery', 'baking', 'cook', 'cooking', 'restaurant', 'brunch'],
    Fitness: ['gym', 'workout', 'fitness', 'running', 'runner', 'volleyball', 'soccer', 'basketball', 'tennis', 'sports', 'lifting', 'yoga'],
    Tech: ['coding', 'code', 'computer', 'programming', 'tech', 'side project'],
    Travel: ['travel', 'trip', 'abroad', 'backpacking', 'vacation'],
    Academics: ['study', 'research', 'academics', 'class', 'data science', 'economics', 'psychology', 'computer science'],
  }
  const lowerBio = bio.toLowerCase()
  const detectedInterests = Object.entries(keywordGroups)
    .filter(([, keywords]) => keywords.some((keyword) => lowerBio.includes(keyword)))
    .map(([category]) => category)
  const selectedCategories = Object.entries(interestCategoryMap)
    .filter(([, choices]) => writtenInterests.some((interest) => choices.includes(interest)))
    .map(([category]) => category)
  return [...new Set([...writtenInterests, ...selectedCategories, ...detectedInterests])]
}
function profileMajors(person) {
  return (person.major || '')
    .split(/\s*(?:\+|&|\band\b)\s*/i)
    .map((major) => major.trim())
    .filter(Boolean)
}
function NavBar({ session }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span>Orbit</span><span className="brand-mark" aria-hidden="true" />
      </Link>
      <nav className="main-nav" aria-label="Primary navigation">
        <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink>
        <NavLink to="/discover" className={({ isActive }) => isActive ? 'active' : ''}>Discover</NavLink>
        <NavLink to="/account" className={({ isActive }) => isActive ? 'active' : ''}>Account</NavLink>
      </nav>
    </header>
  )
}
function BookmarkIcon({ filled = false }) {
  return <svg className="bookmark-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
}
function PersonCard({ person, saved, onToggleSave }) {
  const initials = initialsFor(person)
  const interests = profileInterests(person)
  return (
    <article className="person-card">
      <div className="card-cover">
        <span className="class-pill">Class of {person.graduationYear}</span>
        <span className="cover-initials">{initials}</span>
        <button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={() => onToggleSave(person.id)} aria-label={saved ? 'Remove from saved' : 'Save profile'}>
          <BookmarkIcon filled={saved} />
        </button>
        <span className="availability"><i />{person.availability || 'Free after class'}</span>
      </div>
      <div className="person-card-body">
        <div className="person-name-row">
          <h3>{person.firstName} {person.lastName}</h3>
        </div>
        <p className="person-major">{profileMajors(person).join(', ') || 'Northwestern student'}</p>
        <p className="person-bio">{person.bio || 'Still figuring out what to put here — say hi anyway.'}</p>
        <div className="interest-tags">{interests.slice(0, 3).map((interest) => <span key={interest}>{interest}</span>)}</div>
        <Link className="text-link" to={`/people/${person.id}`}>View profile <span>↗</span></Link>
      </div>
    </article>
  )
}
function LoadingState() {
  return <div className="loading-state"><span className="spinner" />Waking up the Orbit server…</div>
}
function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) navigate('/discover', { replace: true })
    })
    return () => { active = false }
  }, [navigate])
  async function login(event) {
    event.preventDefault()
    setSaving(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setMessage(error.message)
    } else {
      navigate('/discover')
    }
    setSaving(false)
  }
  async function makeAccount() {
    if (!email.trim() || password.length < 6) {
      setMessage('Enter a valid email and a password with at least 6 characters.')
      return
    }
    setSaving(true)
    setMessage('')
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setMessage(error.message)
    } else if (data.session) {
      navigate('/create')
    } else {
      setMessage('Account created. Log in to create your profile.')
    }
    setSaving(false)
  }
  return (
    <main className="form-page page-width">
      <div className="eyebrow">Orbit login</div>
      <h1>Log in to find your people.</h1>
      <p className="page-intro">Create a small account so the directory is not open to everyone.</p>
      <form className="profile-form" onSubmit={login}>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="6" required />
        </label>
        {message && <p className="form-error">{message}</p>}
        <div className="profile-actions">
          <button className="button-link" type="submit" disabled={saving}>{saving ? 'Logging in…' : 'Log in'}</button>
          <button className="button-link button-quiet" type="button" onClick={makeAccount} disabled={saving}>Create account</button>
        </div>
      </form>
    </main>
  )
}
function ProfileForm({ oldPerson, buttonText, onFinished, session }) {
  const [formValues, setFormValues] = useState(() => {
    if (oldPerson) {
      return {
        firstName: oldPerson.firstName || '',
        lastName: oldPerson.lastName || '',
        email: oldPerson.email || '',
        bio: oldPerson.bio || '',
        major: oldPerson.major || '',
        graduationYear: oldPerson.graduationYear || '',
        availability: oldPerson.availability || '',
        profilePictureUrl: oldPerson.profilePicture || oldPerson.profilePictureUrl || '',
        interests: Array.isArray(oldPerson.interests) ? oldPerson.interests : [],
      }
    }
    return { ...emptyProfile, email: session?.user?.email || '' }
  })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  function handleInputChange(event) {
    const fieldName = event.target.name
    const fieldValue = event.target.value
    setFormValues({
      ...formValues,
      [fieldName]: fieldValue,
    })
  }
  function toggleInterest(interest) {
    setFormValues((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }))
  }
  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    const address = oldPerson
      ? `${API_URL}/${oldPerson.id}`
      : API_URL
    const requestMethod = oldPerson ? 'PUT' : 'POST'
    try {
      const response = await fetch(address, {
        method: requestMethod,
        headers: {
          'Content-Type': 'application/json',
          ...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify(formValues),
      })
      if (!response.ok) {
        const responseBody = await response.json().catch(() => null)
        throw new Error(responseBody?.error || `The profile request returned ${response.status}.`)
      }
      const savedPerson = await response.json()
      onFinished(savedPerson)
    } catch (requestError) {
      setFormError(requestError.message)
    } finally {
      setSaving(false)
    }
  }
  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          First name
          <input name="firstName" value={formValues.firstName} onChange={handleInputChange} required />
        </label>
        <label>
          Last name
          <input name="lastName" value={formValues.lastName} onChange={handleInputChange} required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={formValues.email} onChange={handleInputChange} readOnly={!oldPerson && Boolean(session)} required />
        </label>
        <label>
          Major
          <input name="major" value={formValues.major} onChange={handleInputChange} required />
        </label>
        <label>
          Graduation year
          <input name="graduationYear" value={formValues.graduationYear} onChange={handleInputChange} required />
        </label>
        <label>
          Availability
          <select name="availability" value={formValues.availability} onChange={handleInputChange}>
            <option value="">Choose one</option>
            <option>Free after class</option>
            <option>Weekends</option>
            <option>Evenings</option>
            <option>Mornings</option>
          </select>
        </label>
        <label>
          Profile image URL
          <input name="profilePictureUrl" value={formValues.profilePictureUrl} onChange={handleInputChange} placeholder="https://..." />
        </label>
      </div>
      <label className="wide-form-field">
        A little about you
        <textarea name="bio" value={formValues.bio} onChange={handleInputChange} rows="5" required />
      </label>
      <fieldset className="wide-form-field interest-picker">
        <legend>Interests</legend>
        <p>Choose a few so people can find you through the filters.</p>
        <div className="interest-choice-grid">
          {interestChoices.map((interest) => (
            <label key={interest} className={`interest-choice ${formValues.interests.includes(interest) ? 'selected' : ''}`}>
              <input type="checkbox" checked={formValues.interests.includes(interest)} onChange={() => toggleInterest(interest)} />
              <span>{interest}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {formError && <p className="form-error">{formError}</p>}
      <button className="button-link" type="submit" disabled={saving}>
        {saving ? 'Saving profile…' : buttonText}
      </button>
    </form>
  )
}
function CreateProfilePage({ onPersonCreated, session, authReady, people, peopleLoading }) {
  const navigate = useNavigate()
  if (!authReady) return <main className="form-page page-width"><LoadingState /></main>
  if (!session) {
    return (
      <main className="form-page page-width">
        <div className="eyebrow">Login required</div>
        <h1>Log in before creating a profile.</h1>
        <p className="page-intro">Create a small account first so you can add and manage your Orbit profile.</p>
        <div className="message-card profile-access-card">
          <strong>Your profile will be saved to the shared directory after you log in.</strong>
          <p><Link className="text-link" to="/login">Log in to continue →</Link></p>
        </div>
      </main>
    )
  }
  if (peopleLoading) return <main className="form-page page-width"><LoadingState /></main>
  const existingProfile = people.find((person) => person.authUserId === session.user.id || person.email === session.user.email)
  if (existingProfile) {
    return (
      <main className="form-page page-width">
        <div className="eyebrow">Your orbit profile</div>
        <h1>You already have a profile.</h1>
        <p className="page-intro">Each account can have one Orbit profile. Update your existing profile instead.</p>
        <Link className="button-link" to={`/people/${existingProfile.id}`}>View your profile</Link>
      </main>
    )
  }
  function finishCreating(person) {
    onPersonCreated(person)
    navigate(`/people/${person.id}`)
  }
  return (
    <main className="form-page page-width">
      <div className="eyebrow">Add yourself to the orbit</div>
      <h1>Create your profile.</h1>
      <p className="page-intro">Share a few details so other Wildcats know what you are into.</p>
      <ProfileForm buttonText="Create profile" onFinished={finishCreating} session={session} />
    </main>
  )
}
function EditProfilePage({ people, onPersonUpdated, session }) {
  const { id } = useParams()
  const [person, setPerson] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [profileError, setProfileError] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    async function loadPersonForEditing() {
      try {
        const response = await fetch(`${API_URL}/${id}`)
        if (!response.ok) throw new Error(`The profile returned ${response.status}.`)
        const apiPerson = await response.json()
        setPerson(apiPerson)
      } catch (requestError) {
        const personFromDirectory = people.find((item) => String(item.id) === String(id))
        if (personFromDirectory) {
          setPerson(personFromDirectory)
        } else {
          setProfileError(requestError.message)
        }
      } finally {
        setLoadingProfile(false)
      }
    }
    loadPersonForEditing()
  }, [id, people])
  function finishEditing(updatedPerson) {
    onPersonUpdated(updatedPerson)
    navigate(`/people/${updatedPerson.id}`)
  }
  if (loadingProfile) return <main className="form-page page-width"><LoadingState /></main>
  if (profileError) return <main className="form-page page-width"><div className="message-card"><strong>Could not load this profile.</strong><p>{profileError}</p></div></main>
  return (
    <main className="form-page page-width">
      <div className="eyebrow">Update your orbit profile</div>
      <h1>Edit {person.firstName}&apos;s profile.</h1>
      <ProfileForm oldPerson={person} buttonText="Save changes" onFinished={finishEditing} session={session} />
    </main>
  )
}
function DiscoverPage({ people, loading, error, savedIds, onToggleSave, session }) {
  const [query, setQuery] = useState('')
  const [major, setMajor] = useState('all')
  const [graduationYear, setGraduationYear] = useState('all')
  const [availability, setAvailability] = useState('all')
  const [interest, setInterest] = useState('All')
  const filteredPeople = useMemo(() => people.filter((person) => {
    const searchText = `${person.firstName} ${person.lastName} ${person.major} ${person.bio}`.toLowerCase()
    return searchText.includes(query.toLowerCase())
      && (major === 'all' || profileMajors(person).includes(major))
      && (graduationYear === 'all' || person.graduationYear === graduationYear)
      && (availability === 'all' || person.availability === availability)
      && (interest === 'All' || profileInterests(person).includes(interest))
  }), [people, query, major, graduationYear, availability, interest])
  const majors = [...new Set(people.flatMap(profileMajors))].sort((a, b) => a.localeCompare(b))
  const graduationYears = [...new Set(people.map((person) => person.graduationYear).filter(Boolean))]
  const availabilities = [...new Set(people.map((person) => person.availability).filter(Boolean))]
  const existingProfile = session && people.find((person) => person.authUserId === session.user.id || person.email === session.user.email)
  return (
    <main>
      <section className="directory-section page-width">
        <div className="eyebrow">A campus full of possibilities</div>
        <h1 className="directory-title">People worth meeting.</h1>
        <p className="directory-subtitle">A shared interest is a pretty good place to start looking for people.</p>
        {!existingProfile && <Link className="button-link create-profile-link" to="/create">Create a profile</Link>}
        <div className="filters">
          <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, interest, or activity..." /></label>
          <div className="interest-filter">{interestOptions.map((item) => <button key={item} className={interest === item ? 'selected' : ''} onClick={() => setInterest(item)}>{item}</button>)}</div>
          <div className="select-row">
            <div className="select-wrap"><select value={major} onChange={(event) => setMajor(event.target.value)} aria-label="Filter by major">
              <option value="all">Major</option>
              {majors.map((item) => <option key={item} value={item}>{item}</option>)}
            </select></div>
            <div className="select-wrap"><select value={graduationYear} onChange={(event) => setGraduationYear(event.target.value)} aria-label="Filter by graduation year">
              <option value="all">Graduation year</option>
              {graduationYears.map((item) => <option key={item} value={item}>{item}</option>)}
            </select></div>
            <div className="select-wrap"><select value={availability} onChange={(event) => setAvailability(event.target.value)} aria-label="Filter by availability">
              <option value="all">Availability</option>
              {availabilities.map((item) => <option key={item} value={item}>{item}</option>)}
            </select></div>
          </div>
        </div>
        {loading ? <LoadingState /> : null}
        {!loading && error && <div className="message-card"><strong>The directory could not be loaded.</strong><p>{error}</p>{!session && <Link className="text-link" to="/login">Log in to continue →</Link>}</div>}
        {!loading && !error && <>
          <div className="results-label">{filteredPeople.length} people to get to know</div>
          <div className="people-grid">
            {filteredPeople.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                saved={savedIds.includes(person.id)}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        </>}
        {!loading && !error && filteredPeople.length === 0 && <div className="empty-state"><span>◌</span><h3>{people.length === 0 ? 'No profiles are available yet.' : 'No one in that orbit yet.'}</h3><p>{people.length === 0 ? 'Create a profile to be the first person here.' : 'Try a different search or major.'}</p></div>}
      </section>
    </main>
  )
}
function LandingPage() {
  return (
    <main className="landing-page">
      <section className="landing-copy">
        <p className="eyebrow">Northwestern · DISC</p>
        <h1>Your campus is bigger than your <em>circle.</em></h1>
        <p>Your next connection could be closer than you think.</p>
        <Link className="button-link landing-button" to="/discover">Find your people</Link>
        <div className="landing-note">
          <span>✳</span> Same campus. New connections. All Wildcats welcome.
        </div>
      </section>
      <div className="orbit-cards" aria-label="Example Orbit profile cards">
        <img className="orbit-photo orbit-photo-one" src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=500&q=80" alt="A group of college students spending time together in a library" />
        <img className="orbit-photo orbit-photo-two" src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=500&q=80" alt="Rows of bookshelves inside a university library" />
        <div className="orbit-ring orbit-ring-one" />
        <div className="orbit-ring orbit-ring-two" />
        <div className="orbit-card orbit-card-one">
          <div className="orbit-card-top">
            <small>Northwestern · 2029</small>
            <strong>MC</strong>
          </div>
          <div className="orbit-card-info">
            <b>Maya Chen</b>
            <span>Economics + Data Science</span>
            <div><i>Coffee</i><i>Music</i></div>
          </div>
        </div>
        <div className="orbit-card orbit-card-two">
          <div className="orbit-card-top">
            <small>Northwestern · 2027</small>
            <strong>JL</strong>
          </div>
          <div className="orbit-card-info">
            <b>Jordan Lee</b>
            <span>Computer Science</span>
            <div><i>Figma</i><i>Music</i></div>
          </div>
        </div>
      </div>
      <section className="steps-section">
        <h2 className="steps-title" style={{ whiteSpace: 'nowrap', fontSize: 'clamp(30px, 3.4vw, 50px)' }}>A{`\u00a0`}new{`\u00a0`}connection{`\u00a0`}in{`\u00a0`}three{`\u00a0`}small{`\u00a0`}steps.</h2>
        <div className="steps-grid">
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
    </main>
  )
}
function ProfilePage({ people, savedIds, onToggleSave, onPersonDeleted }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [person, setPerson] = useState(() => people.find((item) => String(item.id) === String(id)) || null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [deleting, setDeleting] = useState(false)
  useEffect(() => {
    async function loadOnePerson() {
      setLoadingProfile(true)
      setProfileError('')
      try {
        const response = await fetch(`${API_URL}/${id}`)
        if (!response.ok) throw new Error(`The profile returned ${response.status}.`)
        const apiPerson = await response.json()
        setPerson(apiPerson)
      } catch (requestError) {
        const personFromDirectory = people.find((item) => String(item.id) === String(id))
        if (personFromDirectory) {
          setPerson(personFromDirectory)
        } else {
          setPerson(null)
          setProfileError(requestError.message)
        }
      } finally {
        setLoadingProfile(false)
      }
    }
    loadOnePerson()
  }, [id, people])
  async function deleteThisPerson() {
    const reallyDelete = window.confirm('Delete this profile from the shared Orbit directory?')
    if (!reallyDelete) return
    setDeleting(true)
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`The delete request returned ${response.status}.`)
      onPersonDeleted(id)
      navigate('/discover')
    } catch (requestError) {
      setProfileError(requestError.message)
      setDeleting(false)
    }
  }
  if (loadingProfile && !person) return <main className="page-width profile-page"><LoadingState /></main>
  if (!person) {
    return (
      <main className="page-width not-found">
        <div className="eyebrow">404 · off the map</div>
        <h1>We couldn’t find that profile.</h1>
        <p>{profileError}</p>
        <Link className="button-link" to="/discover">Back to discover</Link>
      </main>
    )
  }
  const saved = savedIds.includes(person.id)
  const interests = profileInterests(person)
  return (
    <main className="profile-page page-width">
      <button className="back-link" onClick={() => navigate(-1)}>← Back to discover</button>
      <div className="profile-layout">
        <div className="profile-image-panel">
          <span className="university-pill">Northwestern University</span>
          <span className="profile-initials">{initialsFor(person)}</span>
          <span className="profile-availability"><i />{person.availability || 'Open to new connections'}</span>
        </div>
        <div className="profile-copy">
          <div className="eyebrow">A new face in your orbit</div>
          <h1>{person.firstName} {person.lastName}</h1>
          <p className="profile-subtitle">{person.major} · Class of {person.graduationYear}</p>
          <p className="profile-bio">{person.bio}</p>
          <div className="profile-actions">
            <a className="button-link" href={`mailto:${person.email}`}>◌ &nbsp; Let’s connect</a>
      <button className={`button-link button-quiet ${saved ? 'button-saved' : ''}`} onClick={() => onToggleSave(person.id)}><BookmarkIcon filled={saved} /> {saved ? 'Saved' : 'Save profile'}</button>
          </div>
          <div className="profile-management">
            <Link className="text-link" to={`/people/${person.id}/edit`}>Edit profile</Link>
            <button className="delete-link" onClick={deleteThisPerson} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete profile'}</button>
          </div>
          {interests.length > 0 && <div className="common-line">
            <strong>Interests</strong>
            <span>{interests.length} listed</span>
            <div className="interest-tags">{interests.slice(0, 5).map((interest) => <span key={interest}>{interest}</span>)}</div>
          </div>}
        </div>
      </div>
      {profileError && <p className="form-error">{profileError}</p>}
      <h2 className="down-heading">I’m down for...</h2>
      {person.availability ? (
        <div className="interest-tags"><span>{person.availability}</span></div>
      ) : (
        <p className="page-intro">No availability added yet.</p>
      )}
    </main>
  )
}
function SavedPage({ people, savedIds, onToggleSave }) {
  const savedPeople = people.filter((person) => savedIds.includes(person.id))
  return (
    <main className="page-width saved-page">
      <div className="eyebrow">Keep a good connection close</div>
      <h1>Your people, all in one place.</h1>
      <p className="page-intro">The faces you’d like to see again.</p>
      <div className="saved-filters">
        <button className="selected">All saved</button>
        <button>Coffee buddies</button>
        <button>Study partners</button>
        <button>Weekend plans</button>
      </div>
      {savedPeople.length ? (
        <>
          <div className="results-label">{savedPeople.length} saved people</div>
          <div className="people-grid">
            {savedPeople.map((person) => <PersonCard key={person.id} person={person} saved onToggleSave={onToggleSave} />)}
          </div>
        </>
      ) : (
        <div className="empty-state large-empty">
          <span>☆</span>
          <h3>Your orbit is empty for now.</h3>
          <p>Save a profile from Discover and it will show up here.</p>
          <Link className="text-link" to="/discover">Go meet some people →</Link>
        </div>
      )}
    </main>
  )
}
function AboutPage() {
  return (
    <main className="page-width about-page">
      <div className="eyebrow">A student-built project</div>
      <h1>Connection does not have to feel like networking.</h1>
      <p className="page-intro">Orbit is a small experiment in making campus feel a little less anonymous. It is designed around curiosity instead of a feed: notice something, save a person, start a conversation.</p>
      <div className="about-grid">
        <div>
          <span className="about-number">01</span>
          <h3>Start with a detail</h3>
          <p>Profiles are intentionally short. A major, a graduation year, and one sentence can be enough of an opening.</p>
        </div>
        <div>
          <span className="about-number">02</span>
          <h3>Keep it low stakes</h3>
          <p>Saving someone is private. The next step is yours — send a hello, join an event, or leave it for another day.</p>
        </div>
        <div>
          <span className="about-number">03</span>
          <h3>Make campus smaller</h3>
          <p>This project was built for the DISC workshop series as a practice in React, routing, state, and API calls.</p>
        </div>
      </div>
      <div className="about-footer">Built with curiosity at Northwestern <span>✦</span></div>
    </main>
  )
}
function AccountPage({ session, authReady, people }) {
  const navigate = useNavigate()
  if (!authReady) return <main className="page-width account-page"><div className="loading-state"><span className="spinner" />Loading your account…</div></main>
  if (!session) {
    return (
      <main className="page-width account-page">
        <div className="eyebrow">Your Orbit account</div>
        <h1>Your account, all in one place.</h1>
        <p className="page-intro">Log in to manage your account and profile.</p>
        <Link className="button-link" to="/login">Log in</Link>
      </main>
    )
  }
  const profile = people.find((person) => person.authUserId === session.user.id || person.email === session.user.email)
  async function logout() {
    await supabase.auth.signOut()
    navigate('/login')
  }
  return (
    <main className="page-width account-page">
      <div className="eyebrow">Your Orbit account</div>
      <h1>Welcome back.</h1>
      <section className="account-card" aria-label="Account details">
        <div className="account-avatar">{session.user.email?.[0]?.toUpperCase() || 'O'}</div>
        <div className="account-details">
          <span className="account-label">Signed in as</span>
          <strong>{session.user.email}</strong>
          <span className="account-status"><i />Account active</span>
        </div>
      </section>
      <section className="account-card account-profile-card">
        <div>
          <span className="account-label">Your profile</span>
          <h2>{profile ? `${profile.firstName} ${profile.lastName}` : 'No profile yet'}</h2>
          <p>{profile ? profile.major || 'Northwestern student' : 'Create one profile to join the Orbit directory.'}</p>
        </div>
        {profile ? (
          <Link className="button-link account-action" to={`/people/${profile.id}`}>View profile</Link>
        ) : (
          <Link className="button-link account-action" to="/create">Create profile</Link>
        )}
      </section>
      <button className="account-logout" type="button" onClick={logout}>Log out</button>
    </main>
  )
}
function App() {
  const location = useLocation()
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [savedIds, setSavedIds] = useState(() => JSON.parse(localStorage.getItem('orbit-saved') || '[]'))
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    let ignore = false
    async function loadPeople(attempt = 0) {
      const controller = new AbortController()
      const timeoutId = window.setTimeout(() => controller.abort(), 30000)
      try {
        setError('')
        if (!session) {
          setError('Please log in before opening the directory.')
          setLoading(false)
          return
        }
        const response = await fetch(PROFILE_API_URL, {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        })
        if (!response.ok) throw new Error(`The directory returned ${response.status}.`)
        const data = await response.json()
        if (!ignore && Array.isArray(data)) {
          if (data.length === 0 && attempt === 0) {
            await new Promise((resolve) => window.setTimeout(resolve, 1200))
            if (!ignore) return loadPeople(1)
          }
          setPeople(data)
        }
      } catch (requestError) {
        if (!ignore) setError(requestError.name === 'AbortError' ? 'The directory took too long to wake up.' : requestError.message)
      } finally {
        window.clearTimeout(timeoutId)
        if (!ignore) setLoading(false)
      }
    }
    loadPeople()
    return () => { ignore = true }
  }, [session])
  useEffect(() => {
    localStorage.setItem('orbit-saved', JSON.stringify(savedIds))
  }, [savedIds])
  function toggleSave(id) {
    setSavedIds((current) => current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id])
  }
  function addPersonToDirectory(newPerson) {
    setPeople((currentPeople) => [...currentPeople, newPerson])
  }
  function replacePersonInDirectory(updatedPerson) {
    setPeople((currentPeople) => currentPeople.map((person) => {
      if (String(person.id) === String(updatedPerson.id)) {
        return updatedPerson
      }
      return person
    }))
  }
  function removePersonFromDirectory(personId) {
    setPeople((currentPeople) => currentPeople.filter((person) => String(person.id) !== String(personId)))
  }
  if (location.pathname === '/' || location.pathname === '/assignment-3') return <Assignment3Page session={session} />
  return (
    <div className="app-shell">
      <NavBar session={session} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={authReady && session ? <Navigate to="/discover" replace /> : <LoginPage />} />
        <Route path="/account" element={<AccountPage session={session} authReady={authReady} people={people} />} />
        <Route path="/discover" element={<DiscoverPage people={people} loading={!authReady || loading} error={error} savedIds={savedIds} onToggleSave={toggleSave} session={session} />} />
        <Route path="/create" element={<CreateProfilePage onPersonCreated={addPersonToDirectory} session={session} authReady={authReady} people={people} peopleLoading={!authReady || loading} />} />
        <Route path="/people/:id" element={<ProfilePage people={people} savedIds={savedIds} onToggleSave={toggleSave} onPersonDeleted={removePersonFromDirectory} />} />
        <Route path="/people/:id/edit" element={<EditProfilePage people={people} onPersonUpdated={replacePersonInDirectory} session={session} />} />
        <Route path="/saved" element={<SavedPage people={people} savedIds={savedIds} onToggleSave={toggleSave} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer">
        <Link className="brand" to="/">Orbit <span className="brand-mark" aria-hidden="true" /></Link>
        <p>Made for the Northwestern community</p>
      </footer>
    </div>
  )
}
export default App
