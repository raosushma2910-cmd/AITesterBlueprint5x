import {
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  FileSearch,
  LayoutDashboard,
  Library,
  Settings,
  UserRoundSearch,
  WalletCards,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/pipeline', label: 'Job Pipeline', icon: BriefcaseBusiness },
  { path: '/follow-ups', label: 'Follow-ups & Calendar', icon: CalendarClock },
  { path: '/interviews', label: 'Interview Hub', icon: UserRoundSearch },
  { path: '/recruiters', label: 'Recruiter CRM', icon: UserRoundSearch },
  { path: '/resumes', label: 'Resume Library', icon: Library },
  { path: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { path: '/offers', label: 'Offers & Salary', icon: WalletCards },
  { path: '/career-preparation', label: 'Career Preparation', icon: GraduationCap },
  { path: '/job-description-analyzer', label: 'Job Description Analyzer', icon: FileSearch },
  { path: '/settings', label: 'Settings & Backup', icon: Settings },
] as const

type SidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  onCollapse: () => void
  onNavigate: () => void
}

export function Sidebar({ collapsed, mobileOpen, onCollapse, onNavigate }: SidebarProps) {
  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">CP</div>
        <div className="brand-copy">
          <strong>CareerPilot</strong>
          <span>Career command centre</span>
        </div>
      </div>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {navigation.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`}
            title={collapsed ? label : undefined}
            onClick={onNavigate}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <button
        className="collapse-button"
        type="button"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onCollapse}
      >
        {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
      </button>
    </aside>
  )
}
