import { Bell, Menu, Moon, Plus, Search, Sun, UserRound } from 'lucide-react'
import { useTheme } from '../../app/theme-context'
import { useLocation, useNavigate } from 'react-router-dom'

type TopbarProps = {
  onMenu: () => void
}

export function Topbar({ onMenu }: TopbarProps) {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  function openQuickAdd() {
    if (location.pathname !== '/pipeline') {
      navigate('/pipeline', { state: { quickAdd: true } })
      return
    }
    window.dispatchEvent(new Event('career-pilot:quick-add'))
  }

  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" type="button" aria-label="Open navigation" onClick={onMenu}>
        <Menu size={20} />
      </button>
      <label className="global-search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Search CareerPilot</span>
        <input type="search" placeholder="Search jobs, recruiters, notes..." />
        <kbd>Ctrl K</kbd>
      </label>
      <div className="topbar-actions">
        <button className="quick-add-button" type="button" onClick={openQuickAdd}>
          <Plus size={17} />
          <span>Quick Add</span>
        </button>
        <button className="icon-button" type="button" aria-label="Notifications" onClick={() => navigate('/follow-ups')}>
          <Bell size={18} />
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="profile-button" type="button" aria-label="Open profile settings" onClick={() => navigate('/settings')}>
          <UserRound size={18} />
        </button>
      </div>
    </header>
  )
}
