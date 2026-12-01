
import { useEffect, useState } from 'react'
import './App.css'

const initialBooks = [
  { id: 1, title: 'The Untamed', author: 'Mo Xiang Tong Xiu', genre: 'Fantasy · Romance', status: 'Completed', rating: 5, chapters: 113, progress: 113, year: 2026, color: 'cover-one', initials: '陈情令' },
  { id: 2, title: 'A Thousand Autumns', author: 'Meng Xi Shi', genre: 'Historical · BL', status: 'Reading', rating: 0, chapters: 115, progress: 68, year: 2026, color: 'cover-two', initials: '千秋' },
  { id: 3, title: 'The Husky and His White Cat Shizun', author: 'Rou Bao Bu Chi Rou', genre: 'Xianxia · Angst', status: 'Completed', rating: 5, chapters: 311, progress: 311, year: 2026, color: 'cover-three', initials: '二哈' },
  { id: 4, title: 'The Grandmaster of Demonic Cultivation', author: 'Mo Xiang Tong Xiu', genre: 'Fantasy · Mystery', status: 'On hold', rating: 0, chapters: 113, progress: 32, year: 2026, color: 'cover-four', initials: '魔道祖师' },
  { id: 5, title: 'Thousand Miles of Peach Blossoms', author: 'Tang Qi', genre: 'Historical · Fantasy', status: 'Completed', rating: 4, chapters: 58, progress: 58, year: 2025, color: 'cover-five', initials: '三生三世' },
  { id: 6, title: 'The Scum Villain’s Self-Saving System', author: 'Mo Xiang Tong Xiu', genre: 'Comedy · Fantasy', status: 'Want to read', rating: 0, chapters: 81, progress: 0, year: null, color: 'cover-six', initials: '人渣反派' },
]

const filters = ['All books', 'Reading', 'Completed', 'On hold', 'Want to read']
const statuses = ['Want to read', 'Reading', 'Completed', 'On hold']

const emptyDetails = {
  review: '',
  quotes: [],
  characters: [],
  history: [],
  startDate: '',
  finishDate: '',
}

function App() {
  const [books, setBooks] = useState(() => {
    try {
      const saved = localStorage.getItem('reading-archive-books')
      if (saved) {
        const parsed = JSON.parse(saved)
        return parsed.map(book => ({ ...emptyDetails, ...book }))
      }
    } catch (error) {
      console.error('Could not load saved books:', error)
    }
    return initialBooks.map(book => ({ ...emptyDetails, ...book }))
  })

  const [activeFilter, setActiveFilter] = useState('All books')
  const [activeYear, setActiveYear] = useState(null)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [editing, setEditing] = useState(false)
  const [quoteText, setQuoteText] = useState('')
  const [quoteSource, setQuoteSource] = useState('')
  const [characterName, setCharacterName] = useState('')
  const [characterRole, setCharacterRole] = useState('')
  const [characterRelationship, setCharacterRelationship] = useState('')
  const [characterNotes, setCharacterNotes] = useState('')
  const [progressInput, setProgressInput] = useState('')
  const [reviewInput, setReviewInput] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem('reading-archive-books', JSON.stringify(books))
    } catch (error) {
      console.error('Could not save your library:', error)
    }
  }, [books])

  const selectedBook = books.find(book => book.id === selectedId)
const readingYears = [...new Set(
  books.map(book => book.year).filter(Boolean)
)].sort((a, b) => b - a)
  const visibleBooks = books.filter(book => {
  const matchesFilter = activeFilter === 'All books' || book.status === activeFilter
  const matchesYear = activeYear === null || book.year === activeYear
  const matchesSearch = `${book.title} ${book.author} ${book.genre}`
    .toLowerCase().includes(search.toLowerCase())

  return matchesFilter && matchesYear && matchesSearch
})

  function updateBook(id, changes) {
    setBooks(previous =>
      previous.map(book => book.id === id ? { ...book, ...changes } : book)
    )
  }

  function addHistory(book, action, date = new Date().toISOString().slice(0, 10)) {
    const entry = {
      id: Date.now() + Math.random(),
      date,
      action,
    }
    updateBook(book.id, {
      history: [...(book.history || []), entry].sort((a, b) => b.date.localeCompare(a.date)),
    })
  }

  function addBook() {
    const title = window.prompt('What is the title of your novel?')
    if (!title?.trim()) return

    const author = window.prompt('Who is the author?') || 'Unknown author'

    const newBook = {
      ...emptyDetails,
      id: Date.now(),
      title: title.trim(),
      author: author.trim(),
      genre: 'Uncategorised',
      status: 'Want to read',
      rating: 0,
      chapters: 0,
      progress: 0,
      year: null,
      color: 'cover-new',
      initials: 'NEW',
    }

    setBooks(previous => [newBook, ...previous])
    setSelectedId(newBook.id)
    setEditing(true)
    setActiveFilter('All books')
    setSearch('')
  }

  async function saveBookDetails(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const coverFile = form.get('cover')
let coverImage = selectedBook.coverImage || ''

if (coverFile && coverFile.size > 0) {
  coverImage = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(coverFile)
  })
}
    const changes = {
      title: form.get('title').trim(),
      author: form.get('author').trim(),
      genre: form.get('genre').trim(),
      chapters: Math.max(0, Number(form.get('chapters')) || 0),
      status: form.get('status'),
      year: form.get('year') ? Number(form.get('year')) : null,
      startDate: form.get('startDate'),
      finishDate: form.get('finishDate'),
      coverImage,
    }

    updateBook(selectedBook.id, changes)
    setEditing(false)
  }

  function saveProgress(event) {
    event.preventDefault()
    const progress = Math.max(0, Number(progressInput) || 0)
    const updatedProgress = Math.min(progress, selectedBook.chapters || progress)
    const status = updatedProgress >= selectedBook.chapters && selectedBook.chapters > 0
      ? 'Completed'
      : updatedProgress > 0 ? 'Reading' : selectedBook.status

    updateBook(selectedBook.id, { progress: updatedProgress, status })
    addHistory(selectedBook, `Progress updated to chapter ${updatedProgress}`)

    if (status === 'Completed' && selectedBook.status !== 'Completed') {
      updateBook(selectedBook.id, {
        progress: updatedProgress,
        status,
        finishDate: new Date().toISOString().slice(0, 10),
      })
      addHistory(selectedBook, 'Finished reading')
    }

    setProgressInput('')
  }

  function saveReview(event) {
    event.preventDefault()
    updateBook(selectedBook.id, { review: reviewInput })
  }

  function addQuote(event) {
    event.preventDefault()
    if (!quoteText.trim()) return

    const quote = {
      id: Date.now(),
      text: quoteText.trim(),
      source: quoteSource.trim(),
    }

    updateBook(selectedBook.id, {
      quotes: [...(selectedBook.quotes || []), quote],
    })
    setQuoteText('')
    setQuoteSource('')
  }

  function deleteQuote(id) {
    updateBook(selectedBook.id, {
      quotes: selectedBook.quotes.filter(quote => quote.id !== id),
    })
  }

  function addCharacter(event) {
    event.preventDefault()
    if (!characterName.trim()) return

    const character = {
      id: Date.now(),
      name: characterName.trim(),
      role: characterRole.trim(),
      relationship: characterRelationship.trim(),
      notes: characterNotes.trim(),
    }

    updateBook(selectedBook.id, {
      characters: [...(selectedBook.characters || []), character],
    })

    setCharacterName('')
    setCharacterRole('')
    setCharacterRelationship('')
    setCharacterNotes('')
  }

  function deleteCharacter(id) {
    updateBook(selectedBook.id, {
      characters: selectedBook.characters.filter(character => character.id !== id),
    })
  }

  function deleteHistory(id) {
    updateBook(selectedBook.id, {
      history: selectedBook.history.filter(entry => entry.id !== id),
    })
  }

  function changeStatus(status) {
    updateBook(selectedBook.id, { status })
    addHistory(selectedBook, `Status changed to ${status}`)

    if (status === 'Reading' && !selectedBook.startDate) {
      updateBook(selectedBook.id, {
        status,
        startDate: new Date().toISOString().slice(0, 10),
      })
    }

    if (status === 'Completed') {
      updateBook(selectedBook.id, {
        status,
        finishDate: new Date().toISOString().slice(0, 10),
      })
    }
  }

  function deleteBook() {
    if (!window.confirm(`Are you sure you want to delete "${selectedBook.title}"?`)) return
    setBooks(previous => previous.filter(book => book.id !== selectedBook.id))
    setSelectedId(null)
  }

  function formatDate(date) {
    if (!date) return '—'
    return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

function exportLibrary() {
  const backup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    books: books
  }

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'reading-archive-backup.json'
  link.click()
  URL.revokeObjectURL(url)
}

async function importLibrary(event) {
  const file = event.target.files[0]
  if (!file) return

  try {
    const data = JSON.parse(await file.text())
    const importedBooks = Array.isArray(data) ? data : data.books

    if (
      !Array.isArray(importedBooks) ||
      !importedBooks.every(book => book && typeof book === 'object' && book.id != null)
    ) {
      throw new Error('Invalid backup file')
    }

    if (!window.confirm('Import this backup? Your current library will be replaced.')) return

    setBooks(importedBooks.map(book => ({
      ...emptyDetails,
      ...book
    })))

    alert('Your library has been restored!')
  } catch (error) {
    alert('Could not import this backup. Please check the file.')
    console.error(error)
  } finally {
    event.target.value = ''
  }
}


  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">mei<span>archive.</span></div>

        <div className="side-label">LIBRARY</div>
        <nav className="navigation">
          <button className={!selectedBook && activeFilter === 'All books' ? 'nav-item active' : 'nav-item'}
            onClick={() => {
  setSelectedId(null)
  setActiveFilter('All books')
  setActiveYear(null)
}}>
            <span>▦</span> All books <small>{books.length}</small>
          </button>

          {filters.slice(1).map(filter => (
  <button key={filter}
    className={!selectedBook && activeFilter === filter && activeYear === null ? 'nav-item active' : 'nav-item'}
    onClick={() => {
      setSelectedId(null)
      setActiveFilter(filter)
      setActiveYear(null)
    }}>
    <span>{filter === 'Reading' ? '◷' : filter === 'Completed' ? '✓' : filter === 'On hold' ? 'Ⅱ' : '＋'}</span>
    {filter}
  </button>
))}
        </nav>
        <div className="side-label secondary-label">READING YEARS</div>
<nav className="navigation">
  {readingYears.map(year => (
    <button
      key={year}
      className={!selectedBook && activeYear === year ? 'nav-item active' : 'nav-item'}
      onClick={() => {
        setSelectedId(null)
        setActiveFilter('All books')
        setActiveYear(year)
      }}
    >
      <span>▤</span> {year}
      <small>{books.filter(book => book.year === year).length}</small>
    </button>
  ))}
</nav>
        

    

        <div className="sidebar-bottom">
          <div className="side-label">MY SPACE</div>
          <p>A little corner for all the stories i've read.</p>
          <div className="sidebar-footer">PERSONAL LIBRARY · EST. 2026</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            LIBRARY <span>/</span> {selectedBook ? selectedBook.title.toUpperCase() : 'ALL BOOKS'}
          </div>
          <button className="add-button" onClick={addBook}>＋ <span>Add a book</span></button>
        </header>

        {selectedBook ? (
          <section className="detail-page">
            <button className="back-button" onClick={() => { setSelectedId(null); setEditing(false) }}>
              ← Back to library
            </button>

            <div className="detail-layout">
  <div className={`book-cover detail-cover ${selectedBook.color}`}>
    {selectedBook.coverImage && (
      <img
        src={selectedBook.coverImage}
        alt={selectedBook.title}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          position: 'absolute',
          inset: 0
        }}
      />
    )}
    <span className="cover-top">A NOVEL</span>
    <span className="cover-title">{selectedBook.initials}</span>
    <span className="cover-bottom">READING ARCHIVE</span>
  </div>


              <div className="detail-info">
                <div className="eyebrow">{selectedBook.genre}</div>
                <h1>{selectedBook.title}</h1>
                <p className="detail-author">by {selectedBook.author}</p>
                <span className="status-pill">{selectedBook.status}</span>

                <div className="detail-stats">
                  <div><strong>{selectedBook.progress}/{selectedBook.chapters}</strong><span>CHAPTERS</span></div>
                  <div><strong>{selectedBook.rating ? '★'.repeat(selectedBook.rating) : '—'}</strong><span>YOUR RATING</span></div>
                  <div><strong>{selectedBook.year || '—'}</strong><span>READ IN</span></div>
                </div>

                <h3>Reading progress</h3>
                <div className="progress-track">
                  <div style={{ width: `${selectedBook.chapters ? Math.min(100, selectedBook.progress / selectedBook.chapters * 100) : 0}%` }} />
                </div>
                <p className="progress-caption">
                  {selectedBook.chapters ? Math.round(selectedBook.progress / selectedBook.chapters * 100) : 0}% completed
                </p>
              </div>
            </div>

            <div className="detail-actions">
              <button className="secondary-button" onClick={() => setEditing(!editing)}>
                {editing ? 'Cancel editing' : '✎ Edit book details'}
              </button>
              <button className="delete-button" onClick={deleteBook}>Delete book</button>
            </div>

            {editing && (
              <section className="feature-panel">
                <div className="section-heading">
                  <span>EDIT BOOK</span>
                  <h2>Book information</h2>
                </div>
                
<form className="archive-form" onSubmit={saveBookDetails}>
  <label>
    Title
    <input name="title" defaultValue={selectedBook.title} required />
  </label>

  <label>
    Author
    <input name="author" defaultValue={selectedBook.author} required />
  </label>

  <label>
    Genre
    <input name="genre" defaultValue={selectedBook.genre} />
  </label>

  <label>
    Total chapters
    <input name="chapters" type="number" min="0" defaultValue={selectedBook.chapters} />
  </label>

  <label>
    Reading status
    <select name="status" defaultValue={selectedBook.status}>
      {statuses.map(status => <option key={status}>{status}</option>)}
    </select>
  </label>

  <label>
    Reading year
    <input name="year" type="number" min="1900" max="2100" defaultValue={selectedBook.year || ''} />
  </label>

<label>
  Started reading
  <input
    type="date"
    name="startDate"
    defaultValue={selectedBook.startDate || ''}
  />
</label>

<label>
  Finished reading
  <input
    type="date"
    name="finishDate"
    defaultValue={selectedBook.finishDate || ''}
  />
</label>


  {/* NEW: Book cover upload */}
  <label>
    Book cover
    <input
      type="file"
      name="cover"
      accept="image/png,image/jpeg,image/webp"
    />
  </label>

  <button className="add-button" type="submit">Save changes</button>
</form>

              </section>
            )}

            <section className="feature-panel">
              <div className="section-heading">
                <span>01 — YOUR READING JOURNEY</span>
                <h2>Reading progress</h2>
                <p>Keep track of where you are in the story.</p>
              </div>

              <form className="archive-form progress-form" onSubmit={saveProgress}>
                <label>Current chapter
                  <input type="number" min="0" max={selectedBook.chapters || undefined}
                    value={progressInput} onChange={event => setProgressInput(event.target.value)}
                    placeholder={String(selectedBook.progress)} />
                </label>
                <button className="add-button" type="submit">Update progress</button>
              </form>

              <div className="date-grid">
                <div><span>STARTED READING</span><strong>{formatDate(selectedBook.startDate)}</strong></div>
                <div><span>FINISHED READING</span><strong>{formatDate(selectedBook.finishDate)}</strong></div>
              </div>

              <div className="status-editor">
                <label>Change reading status</label>
                <select value={selectedBook.status} onChange={event => changeStatus(event.target.value)}>
                  {statuses.map(status => <option key={status}>{status}</option>)}
                </select>
              </div>
            </section>

            <section className="feature-panel">
              <div className="section-heading">
                <span>02 — YOUR THOUGHTS</span>
                <h2>My review</h2>
                <p>What did you think of this story?</p>
              </div>

              <form className="archive-form" onSubmit={saveReview}>
                <label>Your rating
                  <div className="rating-picker">
                    {[1, 2, 3, 4, 5].map(number => (
                      <button key={number} type="button"
                        className={selectedBook.rating >= number ? 'rating-star selected' : 'rating-star'}
                        onClick={() => updateBook(selectedBook.id, { rating: number })}>
                        ★
                      </button>
                    ))}
                    {selectedBook.rating > 0 && (
                      <button type="button" className="clear-rating"
                        onClick={() => updateBook(selectedBook.id, { rating: 0 })}>Clear</button>
                    )}
                  </div>
                </label>
                <label>Your review
                  <textarea rows="6" value={reviewInput || selectedBook.review || ''}
                    onChange={event => setReviewInput(event.target.value)}
                    placeholder="Write down your thoughts, favourite moments, and impressions..." />
                </label>
                <button className="add-button" type="submit">Save review</button>
              </form>
            </section>

            <section className="feature-panel">
              <div className="section-heading">
                <span>03 — WORDS TO REMEMBER</span>
                <h2>Favourite quotes</h2>
                <p>Keep the passages you never want to forget.</p>
              </div>

              <form className="archive-form" onSubmit={addQuote}>
                <label>Quote<textarea rows="3" value={quoteText}
                  onChange={event => setQuoteText(event.target.value)}
                  placeholder="Write your favourite passage..." required /></label>
                <label>Chapter or source (optional)
                  <input value={quoteSource} onChange={event => setQuoteSource(event.target.value)}
                    placeholder="e.g. Chapter 42" />
                </label>
                <button className="add-button" type="submit">＋ Save quote</button>
              </form>

              <div className="saved-items">
                {selectedBook.quotes?.length ? selectedBook.quotes.map(quote => (
                  <article className="quote-card" key={quote.id}>
                    <div className="quote-mark">“</div>
                    <blockquote>{quote.text}</blockquote>
                    <div className="saved-item-footer">
                      <span>{quote.source || 'No source added'}</span>
                      <button className="text-button" onClick={() => deleteQuote(quote.id)}>Delete</button>
                    </div>
                  </article>
                )) : <p className="empty-feature">Your favourite passages will appear here.</p>}
              </div>
            </section>

            <section className="feature-panel">
              <div className="section-heading">
                <span>04 — THE PEOPLE IN THE STORY</span>
                <h2>Characters & relationships</h2>
                <p>Keep track of the characters and connections you love.</p>
              </div>

              <form className="archive-form" onSubmit={addCharacter}>
                <label>Character name<input value={characterName}
                  onChange={event => setCharacterName(event.target.value)}
                  placeholder="Character's name" required /></label>
                <label>Role or description<input value={characterRole}
                  onChange={event => setCharacterRole(event.target.value)}
                  placeholder="e.g. Main character" /></label>
                <label>Relationship<input value={characterRelationship}
                  onChange={event => setCharacterRelationship(event.target.value)}
                  placeholder="e.g. Love interest, best friend..." /></label>
                <label>Additional notes<textarea rows="2" value={characterNotes}
                  onChange={event => setCharacterNotes(event.target.value)}
                  placeholder="Anything you want to remember..." /></label>
                <button className="add-button" type="submit">＋ Add character</button>
              </form>

              <div className="character-grid">
                {selectedBook.characters?.length ? selectedBook.characters.map(character => (
                  <article className="character-card" key={character.id}>
                    <div className="character-initial">{character.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <h3>{character.name}</h3>
                      {character.role && <p>{character.role}</p>}
                      {character.relationship && <span>{character.relationship}</span>}
                      {character.notes && <p>{character.notes}</p>}
                    </div>
                    <button className="text-button" onClick={() => deleteCharacter(character.id)}>Delete</button>
                  </article>
                )) : <p className="empty-feature">Your characters will appear here.</p>}
              </div>
            </section>

            <section className="feature-panel">
              <div className="section-heading">
                <span>05 — YOUR TIMELINE</span>
                <h2>Reading history</h2>
                <p>A little record of your journey through this book.</p>
              </div>

              <div className="saved-items">
                {selectedBook.history?.length ? selectedBook.history.map(entry => (
                  <article className="history-entry" key={entry.id}>
                    <div className="history-dot" />
                    <div>
                      <strong>{entry.action}</strong>
                      <span>{formatDate(entry.date)}</span>
                    </div>
                    <button className="text-button" onClick={() => deleteHistory(entry.id)}>Delete</button>
                  </article>
                )) : <p className="empty-feature">Your reading activity will appear here as you update your progress and status.</p>}
              </div>
            </section>
          </section>
        ) : (
          <section className="library-page">
            
<div className="page-heading">
  <div>
    <div className="eyebrow">YOUR PERSONAL COLLECTION</div>
    <h1>My library<span>.</span></h1>
    <p>A home for every story, no matter where it comes from.</p>

    <div className="backup-actions">
      <button className="add-button" onClick={exportLibrary}>
        ↓ Export library
      </button>

      <label className="add-button">
        ↑ Import library
        <input
          type="file"
          accept=".json,application/json"
          onChange={importLibrary}
          hidden
        />
      </label>
    </div>
  </div>

  <div className="book-count">
    <strong>{books.length.toString().padStart(2, '0')}</strong>
    <span>BOOKS IN LIBRARY</span>
  </div>
</div>


            <div className="toolbar">
              <div className="filter-list">
                {filters.map(filter => (
                  <button key={filter} onClick={() => setActiveFilter(filter)}
                    className={activeFilter === filter ? 'filter active-filter' : 'filter'}>
                    {filter}
                  </button>
                ))}
              </div>
              <input className="search-input" placeholder="⌕ Search your library..."
                value={search} onChange={event => setSearch(event.target.value)} />
            </div>

            <div className="gallery-heading">
              <span>{activeFilter.toUpperCase()}</span>
              <span>{visibleBooks.length} TITLES</span>
            </div>

            <div className="book-grid">
              {visibleBooks.map(book => (
                <button className="book-card" key={book.id} onClick={() => {
                  setSelectedId(book.id)
                  setEditing(false)
                  setReviewInput('')
                  setProgressInput('')
                }}>
                 <div className={`book-cover ${book.color}`}>
  {book.coverImage && (
    <img
      src={book.coverImage}
      alt={book.title}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        position: 'absolute',
        inset: 0
      }}
    />
  )}
  <span className="cover-top">A NOVEL</span>
  <span className="cover-title">{book.initials}</span>
  <span className="cover-bottom">READING ARCHIVE</span>
</div>
                  <div className="card-info">
                    <div className="card-title">{book.title}</div>
                    <div className="card-author">{book.author}</div>
                    <div className="card-meta">
                      <span>{book.status}</span>
                      {book.rating > 0 && <span className="stars">{'★'.repeat(book.rating)}</span>}
                    </div>
                  </div>
                </button>
              ))}
              {visibleBooks.length === 0 && (
                <p className="empty-message">No books found. Try another search or add a new book.</p>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
