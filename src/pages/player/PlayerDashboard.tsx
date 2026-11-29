import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { queryClient } from '@/api/queryClient'
import { WorkspaceMenu } from '@/features/auth/components/WorkspaceMenu'
import { PlayerLocationPicker, locationParams, useDiscoveryLocation } from '@/features/location/CityPicker'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { usePlayerProfileStore } from '@/features/player/store/playerProfileStore'
import { useRegistrationStore } from '@/features/registrations/store/registrationStore'
import { useTournamentStore } from '@/features/tournaments/store/tournamentStore'
import { tournamentService } from '@/features/tournaments/services/tournamentService'
import { friendlyService } from '@/features/friendly/services/friendlyService'
import { formatDateDisplay } from '@/features/tournaments/utils/tournamentHelpers'
import { useAuthStore } from '@/store/authStore'
import { AppIcon } from '@/components/mobile/MobileAppShell'
import dashboardBackground from '@/assets/ref2.png'

type GameFilter = 'All' | 'Doubles' | 'Singles'
const gameFilters: GameFilter[] = ['All', 'Doubles', 'Singles']
const quickActions = [
  { title: 'Find Games', subtitle: 'Play with other players', to: '/player/friendly-matches', icon: 'users' as const, tint: 'bg-[#EAFBEA]', color: 'text-[#078A0B]' },
  { title: 'Tournaments', subtitle: 'Compete & improve', to: '/player/tournaments', icon: 'trophy' as const, tint: 'bg-[#FFF4E5]', color: 'text-[#F2940B]' },
  { title: 'Book Court', subtitle: 'Find and book courts', to: '/player/courts', icon: 'calendar' as const, tint: 'bg-[#E8F3FF]', color: 'text-[#1680EF]' },
]
const PlayerDashboard = () => {
  const user = useAuthStore(state => state.user)
  const profile = usePlayerProfileStore(state => state.profile)
  const { unreadCount } = useNotifications()
  const tournaments = useTournamentStore(state => state.tournaments)
  const registrations = useRegistrationStore(state => state.registrations)
  const location = useDiscoveryLocation(state => state.location)
  const [filter, setFilter] = useState<GameFilter>('All')
  const [showAll, setShowAll] = useState(false)
  const [showLocationPicker, setShowLocationPicker] = useState(false)
  const nearby = useQuery({
    queryKey: ['home-nearby-tournaments', user?.id, location],
    queryFn: ({ signal }) => tournamentService.discover({ ...(location ? locationParams(location) : {}), nearby: true, view: 'OPEN', size: 6, page: 1 }, signal),
    enabled: Boolean(user && location), retry: false,
  }, queryClient)
  const friendly = useQuery({
    queryKey: ['home-friendly-games', user?.id],
    queryFn: friendlyService.getFriendlyMatches,
    enabled: Boolean(user), retry: false,
  }, queryClient)

  if (!user) return <div className="p-6 text-center">Please log in</div>
  const confirmed = registrations.filter(item => item.playerId === profile?.id && ['REGISTERED', 'CONFIRMED'].includes(item.status))
  const open = (location ? nearby.data?.items ?? [] : tournaments).filter(item =>
    item.status === 'PUBLISHED' && item.categories.some(category => category.registrationPhase === 'OPEN' && !confirmed.some(entry => entry.categoryId === category.id && entry.tournamentId === item.id)),
  )
  const playerName = profile?.fullName?.trim().split(/\s+/)[0] || user.displayName?.trim().split(/\s+/)[0] || 'Player'
  const games = (friendly.data ?? []).filter(game =>
    (game.status === 'OPEN' || game.status === 'ACTIVE') &&
    (filter === 'All' || game.event_type === filter.toUpperCase())
  )
  const visibleGames = showAll ? games : games.slice(0, 3)
  const locationLabel = location && 'city' in location ? `${location.city.city}, ${location.city.state}` : location ? 'Near your location' : 'Choose a location'

  return <main className="sk-player-home mx-auto max-w-6xl px-3 pb-8 pt-3 sm:px-6 sm:pt-6">
    <div className="sk-home-top">
      <div>
        <p className="sk-home-brand">Smash<span>Karo</span></p>
        <p className="sk-home-tagline">PLAY · BOOK · COMPETE</p>
      </div>
      <Link className="sk-home-notification" to="/player/notifications" aria-label={`Notifications, ${unreadCount} unread`}>
        <AppIcon name="bell" />{unreadCount > 0 && <span className="sk-unread-dot" />}
      </Link>
      <Link to="/player/profile" className="sk-home-avatar" aria-label="Your profile">{playerName.charAt(0).toUpperCase()}</Link>
    </div>

    <div className="sk-home-location">
      <button type="button" className="sk-location-button" onClick={() => setShowLocationPicker(value => !value)} aria-expanded={showLocationPicker}>⌖ &nbsp;{locationLabel} <span>⌄</span></button>
      {showLocationPicker && <div className="sk-location-panel"><PlayerLocationPicker /></div>}
    </div>

    <header className="sk-home-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(0,45,28,.78), rgba(0,36,23,.25)), url(${dashboardBackground})` }}>
      <div className="sk-home-hero-copy">
        <p className="sk-home-eyebrow">LET'S PLAY</p>
        <h1>Find your next game</h1>
        <p>Join matches, play tournaments and book courts easily.</p>
        {profile ? <Link to="/player/profile" className="sk-profile-link">{profile.playerCode} · View profile →</Link> : <Link to="/player/profile" className="sk-profile-link">Complete your profile →</Link>}
      </div>
    </header>

    <nav className="sk-home-actions" aria-label="Quick actions">
      {quickActions.map(item => <Link key={item.title} className={`sk-home-action ${item.tint}`} to={item.to}>
        <span className={`sk-home-action-icon ${item.color}`}><AppIcon name={item.icon} className="h-7 w-7" /></span>
        <strong>{item.title}</strong>
        <small>{item.subtitle}</small>
        <span className={`sk-home-action-arrow ${item.color}`}>→</span>
      </Link>)}
    </nav>

    <section className="sk-home-section" aria-label="Tournaments">
      <div className="sk-section-heading"><h2>{location ? 'Tournaments Near You' : 'Open Tournaments'}</h2><Link to="/player/tournaments">See all →</Link></div>
      <p className="sk-section-subtitle">Open registration · {locationLabel}</p>
      {nearby.isLoading && location && <p role="status" className="sk-home-state">Loading tournaments…</p>}
      {nearby.isError && location && <div role="alert" className="sk-home-state">Unable to load nearby tournaments. <button onClick={() => void nearby.refetch()}>Try again →</button></div>}
      {!open.length && (!location || nearby.isSuccess) && <p className="sk-home-state">No open tournaments right now.</p>}
      <div className="sk-home-event-list">
        {open.slice(0, 6).map(item => <Link to={`/player/tournaments/${encodeURIComponent(item.id)}`} key={item.id} className="sk-home-event">
          <div className="sk-home-event-thumb" aria-hidden="true">🏸</div>
          <div className="sk-home-event-copy">
            <span className="sk-home-event-badge">Tournament · Registration open</span>
            <strong>{item.name}</strong>
            <small>◷ {formatDateDisplay(item.tournamentDate)}</small>
            <small>⌖ {item.venueName}</small>
            <span className="sk-home-event-open">View details →</span>
          </div>
        </Link>)}
      </div>
    </section>

    <section className="sk-home-section" aria-label="Games for you">
      <div className="sk-section-heading"><h2>Games for You</h2><button type="button" onClick={() => setShowAll(v => !v)}>{showAll ? 'Show less' : 'See all'} →</button></div>
      <p className="sk-section-subtitle">Friendly matches</p>
      <div className="sk-home-filters" role="group" aria-label="Game format">
        {gameFilters.map(item => <button key={item} type="button" aria-pressed={filter === item} className={filter === item ? 'is-active' : ''} onClick={() => { setFilter(item); setShowAll(false) }}>{item}</button>)}
      </div>
      {friendly.isLoading && <p role="status" className="sk-home-state">Loading games…</p>}
      {friendly.isError && <div className="sk-home-state" role="alert">Unable to load friendly matches. <button onClick={() => void friendly.refetch()}>Try again →</button></div>}
      {friendly.isSuccess && games.length === 0 && <p className="sk-home-state">Your next game is waiting. <Link to="/player/friendly-matches">Explore games →</Link></p>}
      <div className="sk-home-event-list">
        {visibleGames.map(game => <Link key={game.id} to={`/player/friendly-matches/${encodeURIComponent(game.id)}`} className="sk-home-event">
          <div className="sk-home-event-thumb sk-game-thumb" aria-hidden="true">🏸</div>
          <div className="sk-home-event-copy">
            <span className="sk-home-event-badge">Friendly Match · {game.status === 'ACTIVE' ? 'In progress' : 'Open'}</span>
            <strong>{game.title}</strong>
            <small>{game.event_type.toLowerCase()} · {game.format.toLowerCase()}</small>
            <small>{game.participant_count ?? 0} of {game.max_players} players joined</small>
            <span className="sk-home-event-open">View game →</span>
          </div>
        </Link>)}
      </div>
    </section>

    <nav className="sk-home-links" aria-label="Player shortcuts">
      <Link to="/player/registrations">▤ &nbsp;Active entries ({confirmed.length}) →</Link>
      <Link to="/player/entries">▣ &nbsp;My entries →</Link>
      <Link to="/player/players">♧ &nbsp;Find players →</Link>
    </nav>
    <div className="mt-6"><WorkspaceMenu /></div>
  </main>
}
export default PlayerDashboard
