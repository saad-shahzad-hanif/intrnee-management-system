import { type ComponentType, type PropsWithChildren, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelsTopLeft,
  ShieldCheck,
  Star,
  Users,
  Workflow,
  X,
  Mail,
  Briefcase,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import type { Role } from '../../types'
import { useAuthStore } from '../../store/auth'
import { useDataStore } from '../../store/data'
import { Button } from '../ui/Button'


type NavItem = { to: string; label: string; icon: ComponentType<{ className?: string }> }

const navByRole: Record<Role, NavItem[]> = {
  INTERNEE: [
    { to: '/internee', label: 'Overview', icon: LayoutDashboard },
    { to: '/internee/cv', label: 'CV & AI Score', icon: FileText },
    { to: '/internee/attendance', label: 'Attendance', icon: MapPin },
    { to: '/internee/tasks', label: 'Tasks', icon: ClipboardList },
    { to: '/internee/kanban', label: 'Kanban', icon: Workflow },
    { to: '/internee/logs', label: 'Daily Logs', icon: PanelsTopLeft },
    { to: '/internee/reports', label: 'Weekly Reports', icon: FileText },
    { to: '/internee/rate-coach', label: 'Rate Coach', icon: Star },
    { to: '/internee/certificate', label: 'Certificate', icon: ShieldCheck },
  ],
  COACH: [
    { to: '/coach', label: 'Overview', icon: LayoutDashboard },
    { to: '/coach/cvs', label: 'AI-ranked CVs', icon: FileText },
    { to: '/coach/internees', label: 'Internees', icon: Users },
    { to: '/coach/assign', label: 'Assign Tasks', icon: ClipboardList },
    { to: '/coach/logs', label: 'Review Logs', icon: PanelsTopLeft },
    { to: '/coach/evaluation', label: 'Monthly Evaluation', icon: FileText },
    { to: '/coach/alerts', label: 'Burnout Alerts', icon: Bell },
    { to: '/coach/completion', label: 'Completion', icon: ShieldCheck },
  ],
  UNIVERSITY: [
    { to: '/university', label: 'Cohort Dashboard', icon: LayoutDashboard },
    { to: '/university/internees', label: 'All Internees', icon: Users },
    { to: '/university/attendance', label: 'Attendance', icon: MapPin },
    { to: '/university/clo-plo', label: 'CLO/PLO Mapping', icon: GraduationCap },
    { to: '/university/evaluations', label: 'Evaluations', icon: FileText },
    { to: '/university/alerts', label: 'AI Alerts', icon: Bell },
    { to: '/university/certificates', label: 'Certificates', icon: ShieldCheck },
  ],
}

const roleGradients: Record<Role, string> = {
  INTERNEE: 'from-cyan-500 to-blue-600',
  COACH: 'from-purple-500 to-pink-600',
  UNIVERSITY: 'from-emerald-500 to-teal-600',
}

export function AppShell({ role, children }: PropsWithChildren<{ role: Role }>) {
  const user = useAuthStore((s) => s.currentUser)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const unreadCount = useDataStore((s) =>
    s.notifications.filter((n) => n.role === role && (n.userId ? n.userId === user?.id : true) && !n.read).length,
  )
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showUserDetails, setShowUserDetails] = useState(false)

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          />
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1600px] px-4 py-5 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          {/* Sidebar */}
          <motion.aside
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
              'fixed left-0 top-0 bottom-0 z-50 w-80 transform transition-transform lg:relative lg:transform-none',
              sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
            )}
          >
            <div className="h-full flex flex-col rounded-2xl border border-slate-200/60 bg-white/95 backdrop-blur-sm shadow-xl overflow-hidden">
              {/* Sidebar Header */}
              <div className={cn('bg-gradient-to-r', roleGradients[role], 'p-6 text-white relative overflow-hidden')}>
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white" />
                </div>
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-white/20 backdrop-blur-sm text-white grid place-items-center font-bold text-lg border border-white/30">
                      IMS
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-base">Internee Manager</div>
                      <div className="text-xs opacity-90">{role === 'INTERNEE' ? 'Student' : role === 'COACH' ? 'Coach' : 'University'}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSidebarOpen(false)}
                    className="lg:hidden text-white hover:bg-white/20 rounded-lg p-1 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Sidebar Navigation */}
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <div className="space-y-1">
                  {navByRole[role].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                          isActive
                            ? `bg-gradient-to-r ${roleGradients[role]} text-white shadow-md`
                            : 'text-slate-700 hover:bg-slate-100 active:bg-slate-200',
                        )
                      }
                      end={item.to === `/${role.toLowerCase()}`}
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </nav>

              {/* Sidebar Footer - Clickable User Card */}
              <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                <button 
                  onClick={() => setShowUserDetails(true)}
                  className="w-full text-left hover:bg-slate-100 rounded-lg p-2 -m-2 transition-colors"
                >
                  <div className="flex items-center gap-3 mb-3">
                    {user?.profilePicture ? (
                      <img 
                        src={user.profilePicture} 
                        alt={user.name}
                        className="h-10 w-10 rounded-full object-cover border-2 border-white shadow-sm"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-sm font-bold text-slate-700">
                        {user?.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-900">{user?.name ?? '—'}</div>
                      <div className="truncate text-xs text-slate-500">{user?.email ?? ''}</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-2">
                    {role === 'COACH' ? <Building2 className="h-4 w-4 flex-shrink-0" /> : <GraduationCap className="h-4 w-4 flex-shrink-0" />}
                    <span className="truncate">
                      {role === 'COACH'
                        ? user?.company ?? '—'
                        : role === 'INTERNEE'
                          ? `${user?.company ?? '—'} • ${user?.university ?? '—'}`
                          : user?.university ?? '—'}
                    </span>
                  </div>
                </button>
                <Button
                  variant="danger"
                  size="sm"
                  className="w-full mt-3"
                  onClick={() => {
                    logout()
                    alert('You logged out successfully')
                    navigate('/auth/login')
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </motion.aside>

          {/* Main Content */}
          <main className="min-w-0">
            {/* Top Bar */}
            <div className="mb-8 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <div className="text-sm font-medium text-slate-600">Welcome back</div>
                  <h1 className="text-3xl font-bold text-slate-900 mt-1">Dashboard</h1>
                </motion.div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate(`/${role.toLowerCase()}/notifications`)}
                  className="relative"
                >
                  <Bell className="h-5 w-5" />
                  <span className="hidden sm:inline">Notifications</span>
                  <AnimatePresence initial={false}>
                    {unreadCount > 0 && (
                      <motion.span
                        key="count"
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        className="absolute -top-2 -right-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-pink-600 px-1.5 text-xs font-bold text-white"
                      >
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>

                {/* Mobile Menu Button */}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden inline-flex items-center justify-center h-11 px-4 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Page Content with Animation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="space-y-6"
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>

      {/* User Details Modal */}
      <AnimatePresence>
        {showUserDetails && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowUserDetails(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2"
            >
              <div className="mx-4 rounded-2xl border border-slate-200 bg-white shadow-2xl">
                {/* Header with Profile Picture */}
                <div className={`rounded-t-2xl bg-gradient-to-r p-6 ${roleGradients[role]}`}>
                  <div className="flex items-center gap-4">
                    {user?.profilePicture ? (
                      <img 
                        src={user.profilePicture} 
                        alt={user.name}
                        className="h-20 w-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold text-white border-4 border-white/30">
                        {user?.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="text-white">
                      <h2 className="text-xl font-bold">{user?.name}</h2>
                      <div className="text-sm opacity-90">{role === 'INTERNEE' ? 'Internee' : role === 'COACH' ? 'Industry Coach' : 'University Supervisor'}</div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-5 w-5 text-slate-400" />
                    <span className="text-slate-700">{user?.email}</span>
                  </div>
                  
                  {role === 'INTERNEE' && (
                    <>
                      <div className="flex items-center gap-3 text-sm">
                        <Building2 className="h-5 w-5 text-slate-400" />
                        <span className="text-slate-700">{user?.company || 'Not assigned'}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <GraduationCap className="h-5 w-5 text-slate-400" />
                        <span className="text-slate-700">{user?.university || 'Not specified'}</span>
                      </div>
                      {user?.program && (
                        <div className="flex items-center gap-3 text-sm">
                          <Briefcase className="h-5 w-5 text-slate-400" />
                          <span className="text-slate-700">{user.program}</span>
                        </div>
                      )}
                    </>
                  )}

                  {role === 'COACH' && (
                    <>
                      <div className="flex items-center gap-3 text-sm">
                        <Building2 className="h-5 w-5 text-slate-400" />
                        <span className="text-slate-700">{user?.company || 'Not specified'}</span>
                      </div>
                      {user?.organization && (
                        <div className="flex items-center gap-3 text-sm">
                          <Briefcase className="h-5 w-5 text-slate-400" />
                          <span className="text-slate-700">{user.organization}</span>
                        </div>
                      )}
                    </>
                  )}

                  {role === 'UNIVERSITY' && (
                    <div className="flex items-center gap-3 text-sm">
                      <GraduationCap className="h-5 w-5 text-slate-400" />
                      <span className="text-slate-700">{user?.university || 'Not specified'}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-5 w-5 text-slate-400" />
                    <span className="text-slate-700">Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                  </div>
                </div>

                {/* Close Button */}
                <div className="border-t border-slate-100 p-4">
                  <Button 
                    variant="secondary" 
                    className="w-full"
                    onClick={() => setShowUserDetails(false)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

