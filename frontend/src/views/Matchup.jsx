// TenX Assessment — do not modify this header
import { useCallback, useEffect, useState } from 'react'
import { fetchMatchup, submitVote } from '../api.js'

export default function MatchupView() {
  const [matchup, setMatchup] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [voting, setVoting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchMatchup()
      setMatchup(data)
    } catch (e) {
      setError(e.message)
      setMatchup(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const onVote = async (winnerId, loserId) => {
    // region: vote-handler
    setVoting(true)
    try {
      await submitVote(winnerId, loserId)
      const next = await fetchMatchup()
      setMatchup(next)
    } catch (e) {
      setError(e.message)
    } finally {
      setVoting(false)
    }
    // endregion: vote-handler
  }

  if (loading && !matchup) return <p>Loading…</p>
  if (error) return <p className="error">{error} — submit more posts to see matchups.</p>
  if (!matchup) return <p>No matchup available.</p>

  const { post_a, post_b } = matchup
  return (
    <div className="matchup">
      <div className="card">
        <p>{post_a.content}</p>
        <button disabled={voting} onClick={() => onVote(post_a.id, post_b.id)}>Pick this one</button>
      </div>
      <div className="card">
        <p>{post_b.content}</p>
        <button disabled={voting} onClick={() => onVote(post_b.id, post_a.id)}>Pick this one</button>
      </div>
    </div>
  )
}
