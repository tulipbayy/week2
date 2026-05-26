import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001'

function App() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editingPostId, setEditingPostId] = useState(null)
  const [period, setPeriod] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')

  const selectedPost = useMemo(
    () => posts.find((post) => post.id === editingPostId) || null,
    [editingPostId, posts],
  )

  useEffect(() => {
    fetchPosts()
  }, [period, sortOrder])

  async function fetchPosts() {
    setLoading(true)
    setError('')

    try {
      const endpoint = period === 'all' ? '/posts' : '/posts/recent'
      const response = await axios.get(`${API_BASE}${endpoint}`, {
        params: period === 'all' ? { sort: sortOrder } : { period, sort: sortOrder },
      })
      setPosts(response.data)
    } catch (err) {
      console.error(err)
      setError('Unable to load posts. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  function resetForm() {
    setName('')
    setMessage('')
    setEditingPostId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!name.trim() || !message.trim()) {
      setError('Please enter both a name and a message.')
      return
    }

    try {
      const payload = { name: name.trim(), message: message.trim() }

      if (editingPostId) {
        await axios.put(`${API_BASE}/posts/${editingPostId}`, payload)
      } else {
        await axios.post(`${API_BASE}/posts`, payload)
      }

      await fetchPosts()
      resetForm()
    } catch (err) {
      console.error(err)
      setError('Unable to save the post. Please try again.')
    }
  }

  async function handleDelete(id) {
    try {
      await axios.delete(`${API_BASE}/posts/${id}`)
      await fetchPosts()
      if (editingPostId === id) {
        resetForm()
      }
    } catch (err) {
      console.error(err)
      setError('Unable to delete the post.')
    }
  }

  function handleEdit(post) {
    setEditingPostId(post.id)
    setName(post.name)
    setMessage(post.message)
  }

  function formatDate(isoString) {
    return isoString ? new Date(isoString).toLocaleString() : 'Unknown'
  }

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">Message Board</p>
          <h1>Post a short message for anyone visiting this site.</h1>
          <p className="intro">
            Enter a username and a message. You can edit or delete existing posts, and filter by recent content.
          </p>
        </div>
      </header>

      <main className="layout-grid">
        <section className="form-card">
          <div className="form-header">
            <h2>{editingPostId ? 'Edit Message' : 'New Message'}</h2>
            <p>{editingPostId ? 'Update the post and save changes.' : 'Share a new message with everyone.'}</p>
          </div>

          <form onSubmit={handleSubmit} className="message-form">
            <label>
              Name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
              />
            </label>

            <label>
              Message
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your message here"
                rows={5}
              />
            </label>

            {error && <div className="error-banner">{error}</div>}

            <div className="actions-row">
              <button type="submit" className="primary-button">
                {editingPostId ? 'Save update' : 'Post message'}
              </button>
              {editingPostId && (
                <button type="button" className="secondary-button" onClick={resetForm}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <div className="filter-row">
            <label>
              Show
              <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                <option value="all">All posts</option>
                <option value="hour">Last hour</option>
                <option value="day">Last day</option>
                <option value="week">Last week</option>
              </select>
            </label>

            <label>
              Sort
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>
        </section>

        <section className="posts-card">
          <div className="posts-header">
            <h2>Messages</h2>
            {loading ? <span className="status-chip">Loading…</span> : <span className="status-chip">{posts.length} posts</span>}
          </div>

          {posts.length === 0 && !loading ? (
            <div className="empty-state">No messages found yet. Add the first message to get started.</div>
          ) : (
            <div className="posts-list">
              {posts.map((post) => (
                <article key={post.id} className="post-card">
                  <div className="post-meta">
                    <strong>{post.name}</strong>
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                  <p className="post-message">{post.message}</p>
                  <div className="post-actions">
                    <button className="link-button" onClick={() => handleEdit(post)}>
                      Edit
                    </button>
                    <button className="link-button danger" onClick={() => handleDelete(post.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
