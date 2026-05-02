// TenX Assessment — do not modify this header
import { useEffect, useState } from 'react'
import { fetchLeaderboard } from '../api.js'

const POLL_INTERVAL_MS = 5000

const TABS = [
  { mode: 'recent', label: 'New', subtitle: 'Sorted by submission time' },
  { mode: 'best', label: 'Top-rated', subtitle: 'Highest win rate with confidence' },
  { mode: 'hot', label: 'Trending', subtitle: 'Recent engagement × win rate' },
  { mode: 'controversial', label: 'Divisive', subtitle: 'Close win/loss splits with high vote volume' },
]

export default function LeaderboardView() {
  const [activeSort, setActiveSort] = useState('best')
  const [entries, setEntries] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    // region: leaderboard-sync
    let cancelled = false
    const load = () =>
      fetchLeaderboard(activeSort)
        .then((data) => {
          if (!cancelled) {
            setEntries(data)
            setError(null)
          }
        })
        .catch((e) => {
          if (!cancelled) setError(e.message)
        })
    load()
    const id = setInterval(load, POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
    // endregion: leaderboard-sync
  }, [activeSort])

  const active = TABS.find((t) => t.mode === activeSort)

  return (
    <div className="leaderboard">
      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.mode}
            className={t.mode === activeSort ? 'active' : ''}
            onClick={() => setActiveSort(t.mode)}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {active && <p className="subtitle">{active.subtitle}</p>}
      {error && <p className="error">{error}</p>}
      {entries.length === 0 ? (
        <p>No posts yet. Submit one to get started.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Content</th>
              <th>Wins</th>
              <th>Losses</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td className="rank">{e.rank}</td>
                <td>{e.content}</td>
                <td>{e.wins}</td>
                <td>{e.losses}</td>
                <td className="score">{e.score.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
