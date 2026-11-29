import { Link, Outlet, useLocation } from 'react-router-dom'
import { logoutSession } from '@/api/apiClient'
import { useAuthStore } from '@/store/authStore'
import { useNotifications } from '@/features/notifications/hooks/useNotifications'
import { MobileAppHeader, MobileBottomNavigation, RolePageBack } from '@/components/mobile/MobileAppShell'
import smashPointLogo from '@/assets/mlogo.png'

const PlayerLayout = () => {
  const user = useAuthStore(state => state.user)
  const { pathname } = useLocation()
  const homeScreen = pathname === '/player' || pathname === '/player/dashboard'
  const { unreadCount } = useNotifications()
  const navigation = [
    { to: '/player/dashboard', label: 'Home', icon: 'home' as const, match: (path: string) => path === '/player' || path.startsWith('/player/dashboard') },
    { to: '/player/friendly-matches', label: 'Friendly', icon: 'users' as const, match: (path: string) => path.startsWith('/player/friendly-matches') || path.startsWith('/player/players') || path.startsWith('/player/connections') },
    { to: '/player/tournaments', label: 'Tournaments', icon: 'trophy' as const, match: (path: string) => path.startsWith('/player/tournaments') || path.startsWith('/player/registrations') || path.startsWith('/player/entries') || path.startsWith('/player/fixtures') || path.startsWith('/player/matches') },
    { to: '/player/courts', label: 'Bookings', icon: 'calendar' as const, match: (path: string) => path.startsWith('/player/courts') || path.startsWith('/player/court-bookings') },
    { to: '/player/profile', label: 'Profile', icon: 'user' as const, match: (path: string) => path.startsWith('/player/profile') || path.startsWith('/player/medals') || path.startsWith('/player/results') },
  ]

  return <div className="mobile-app-shell">
    {!homeScreen && <MobileAppHeader brand="SmashKaro" section="Player" homeTo="/player/dashboard" notificationsTo="/player/notifications" unreadCount={unreadCount} onLogout={logoutSession} />}
    <div className="desktop-role-bar">
      <div><Link to="/player/dashboard" className="desktop-role-brand"><img src={smashPointLogo} alt="SmashKaro" /><small>Player</small></Link><nav>{navigation.map(item => <Link key={item.to} to={item.to}>{item.label}</Link>)}</nav></div>
      {user && <button type="button" onClick={logoutSession}>Logout</button>}
    </div>
    <main className="mobile-app-content"><RolePageBack homeTo="/player/dashboard" /><Outlet /></main>
    <MobileBottomNavigation items={navigation} />
  </div>
}

export default PlayerLayout
