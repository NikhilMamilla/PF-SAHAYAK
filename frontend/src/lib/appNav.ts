import {
  ArrowLeftRight,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileText,
  Home,
  IdCard,
  Info,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  MessageSquare,
  ScanSearch,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type AppNavItem = {
  to: string
  icon: LucideIcon
  labelKey: string
  /** Marks the two flagship PF Sahayak tools in the sidebar. */
  flagship?: boolean
  match: (pathname: string) => boolean
}

export type AppNavGroup = {
  titleKey: string
  items: AppNavItem[]
}

export const APP_NAV: AppNavGroup[] = [
  {
    titleKey: 'shell.g.overview',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, labelKey: 'nav.dashboard', match: (p) => p === '/dashboard' },
      { to: '/', icon: Home, labelKey: 'nav.home', match: (p) => p === '/' },
      { to: '/services', icon: LayoutGrid, labelKey: 'nav.services', match: (p) => p === '/services' },
    ],
  },
  {
    titleKey: 'shell.g.tools',
    items: [
      {
        to: '/claims/readiness',
        icon: ClipboardCheck,
        labelKey: 'nav.readiness',
        flagship: true,
        match: (p) => p.startsWith('/claims/readiness'),
      },
      {
        to: '/claims/decoder',
        icon: ScanSearch,
        labelKey: 'nav.decoder',
        flagship: true,
        match: (p) => p.startsWith('/claims/decoder'),
      },
      { to: '/claims', icon: FileText, labelKey: 'nav.claims', match: (p) => p === '/claims' },
      { to: '/claims/status', icon: Clock, labelKey: 'nav.status', match: (p) => p === '/claims/status' },
      {
        to: '/claims/documents',
        icon: FileText,
        labelKey: 'nav.documents',
        match: (p) => p.startsWith('/claims/documents'),
      },
    ],
  },
  {
    titleKey: 'shell.g.epf',
    items: [
      { to: '/passbook', icon: BookOpen, labelKey: 'nav.passbook', match: (p) => p === '/passbook' },
      { to: '/profile/kyc', icon: IdCard, labelKey: 'nav.kyc', match: (p) => p.startsWith('/profile') },
      { to: '/transfer', icon: ArrowLeftRight, labelKey: 'nav.transfer', match: (p) => p === '/transfer' },
      { to: '/nomination', icon: Users, labelKey: 'nav.nomination', match: (p) => p === '/nomination' },
    ],
  },
  {
    titleKey: 'shell.g.support',
    items: [
      { to: '/grievance', icon: MessageSquare, labelKey: 'nav.grievance', match: (p) => p === '/grievance' },
      { to: '/help', icon: ListChecks, labelKey: 'nav.faq', match: (p) => p === '/help' },
      { to: '/about', icon: Info, labelKey: 'nav.about', match: (p) => p === '/about' },
      { to: '/impact', icon: LayoutGrid, labelKey: 'nav.impact', match: (p) => p === '/impact' },
    ],
  },
]

/** Label for the current route, used by the app top bar. */
export function currentSectionKey(pathname: string): string {
  for (const group of APP_NAV) {
    for (const item of group.items) {
      if (item.match(pathname)) return item.labelKey
    }
  }
  if (pathname === '/demo-login') return 'common.switchPersona'
  return 'nav.sahayak'
}
