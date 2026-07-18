'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  Bus,
  CalendarDays,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CloudSun,
  HeartPulse,
  LayoutDashboard,
  MessageSquareText,
  NotebookText,
  Settings,
  ShieldAlert,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { usePreferences } from '@/components/theme/theme-provider';
import type { DashboardSnapshot } from '@/lib/dashboard-types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

type AppShellProps = {
  dashboard: DashboardSnapshot;
  children: ReactNode;
};

const navItems: Array<{
  label: string;
  href: Route;
  icon: typeof LayoutDashboard;
  disabled?: boolean;
}> = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard },
    { label: 'AI Operations Assistant', href: '/operations-assistant', icon: MessageSquareText },
    { label: 'Reports', href: '/reports', icon: CalendarDays },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

type NotificationCategory = 'Crowd' | 'Security' | 'Medical' | 'Transport' | 'Weather' | 'AI';

type NotificationItem = {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  tone: 'critical' | 'warning' | 'success' | 'info';
};

function useClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () => setTime(new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' }).format(new Date()));
    update();
    const interval = window.setInterval(update, 1000 * 30);
    return () => window.clearInterval(interval);
  }, []);

  return time;
}

function buildInitialNotifications(dashboard: DashboardSnapshot): NotificationItem[] {
  const crowdZone = dashboard.zones[0];
  const incident = dashboard.incidents[0];
  const weather = dashboard.weather;
  const hero = dashboard.hero;

  return [
    {
      id: `notify-${Date.now()}-crowd`,
      category: 'Crowd',
      title: `${crowdZone.area} pressure watch`,
      body: `${crowdZone.area} is at ${crowdZone.occupancy}% occupancy and queue spillover is extending toward the plaza.`,
      time: 'Now',
      unread: true,
      tone: 'warning',
    },
    {
      id: `notify-${Date.now()}-security`,
      category: 'Security',
      title: incident.title,
      body: `${incident.severity} security escalation is active in the main concourse. Supervisors should keep the east lane clear.`,
      time: '2 min ago',
      unread: true,
      tone: 'critical',
    },
    {
      id: `notify-${Date.now()}-medical`,
      category: 'Medical',
      title: 'First aid demand rising',
      body: 'Two minor medical requests were logged near Gate C while the central point is managing the latest wave.',
      time: '5 min ago',
      unread: false,
      tone: 'info',
    },
    {
      id: `notify-${Date.now()}-transport`,
      category: 'Transport',
      title: 'Shuttle cadence rebalance',
      body: 'West parking shuttles are running 7 minutes behind schedule and should be staggered for the next wave.',
      time: '7 min ago',
      unread: true,
      tone: 'warning',
    },
    {
      id: `notify-${Date.now()}-weather`,
      category: 'Weather',
      title: 'Weather advisory',
      body: `${weather.condition} with ${weather.temperature}; hydration points remain active along the public routes.`,
      time: '10 min ago',
      unread: false,
      tone: 'success',
    },
    {
      id: `notify-${Date.now()}-ai`,
      category: 'AI',
      title: 'AI recommendation ready',
      body: `${hero.recommendedActions[0]} and ${hero.recommendedActions[1].toLowerCase()}.`,
      time: '12 min ago',
      unread: true,
      tone: 'info',
    },
  ];
}

function createLiveNotification(dashboard: DashboardSnapshot): NotificationItem {
  const crowdZone = dashboard.zones[0];
  const incident = dashboard.incidents[0];
  const weather = dashboard.weather;
  const hero = dashboard.hero;
  const templates: NotificationItem[] = [
    {
      id: `notify-${Date.now()}-crowd`,
      category: 'Crowd',
      title: `${crowdZone.area} queue pressure refreshed`,
      body: `Monitoring shows sustained dwell time at ${crowdZone.area.toLowerCase()} with occupancy still near ${crowdZone.occupancy}%.`,
      time: 'Just now',
      unread: true,
      tone: 'warning',
    },
    {
      id: `notify-${Date.now()}-security`,
      category: 'Security',
      title: incident.title,
      body: `${incident.severity} update: maintain access control and redirect pedestrians away from the escalation lane.`,
      time: 'Just now',
      unread: true,
      tone: 'critical',
    },
    {
      id: `notify-${Date.now()}-medical`,
      category: 'Medical',
      title: 'Medical team repositioned',
      body: 'An auxiliary first-aid team has moved to Gate C to support the peak arrival wave.',
      time: 'Just now',
      unread: true,
      tone: 'info',
    },
    {
      id: `notify-${Date.now()}-transport`,
      category: 'Transport',
      title: 'Transport status refresh',
      body: `${weather.condition} is keeping the shuttle loop active, but the west lot remains slightly congested.`,
      time: 'Just now',
      unread: true,
      tone: 'success',
    },
    {
      id: `notify-${Date.now()}-weather`,
      category: 'Weather',
      title: 'Weather watch',
      body: `${weather.advisory}`,
      time: 'Just now',
      unread: true,
      tone: 'info',
    },
    {
      id: `notify-${Date.now()}-ai`,
      category: 'AI',
      title: 'AI recommendation update',
      body: `${hero.recommendedActions[2]} is still the best follow-up action for the current push.`,
      time: 'Just now',
      unread: true,
      tone: 'info',
    },
  ];

  return templates[Math.floor(Math.random() * templates.length)];
}

function isNavActive(pathname: string, href: Route) {
  if (href === '/') {
    return pathname === '/';
  }

  return pathname.startsWith(href);
}

export function AppShell({ dashboard, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => buildInitialNotifications(dashboard));
  const clock = useClock();
  const pathname = usePathname();
  const { preferences } = usePreferences();

  useEffect(() => {
    if (!preferences.notificationsEnabled) {
      return;
    }

    const interval = window.setInterval(() => {
      setNotifications((current) => [createLiveNotification(dashboard), ...current].slice(0, 8));
    }, 18000);

    return () => window.clearInterval(interval);
  }, [dashboard, preferences.notificationsEnabled]);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const markAllRead = () => {
    setNotifications((current) => current.map((item) => ({ ...item, unread: false })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const markOneRead = (id: string) => {
    setNotifications((current) => current.map((item) => (item.id === id ? { ...item, unread: false } : item)));
  };

  const toneClasses: Record<NotificationItem['tone'], string> = {
    critical: 'border-[#EA5455]/25 bg-[#EA5455]/10 text-[#ff9da2]',
    warning: 'border-[#FF9F43]/25 bg-[#FF9F43]/10 text-[#ffd08a]',
    success: 'border-[#28C76F]/25 bg-[#28C76F]/10 text-[#8fe3ad]',
    info: 'border-primary/20 bg-primary/10 text-primary',
  };

  return (
    <div className="min-h-screen bg-transparent text-foreground lg:grid lg:grid-cols-[auto_1fr]">
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 92 : 280 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="hidden border-r border-border/70 bg-[color:var(--surface-strong)]/95 px-4 py-5 shadow-[0_0_80px_rgba(2,8,23,0.16)] lg:flex lg:flex-col"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-sm font-semibold text-primary">SP</div>
            {!collapsed ? (
              <div>
                <p className="font-heading text-lg font-semibold tracking-tight text-foreground">StadiumPilot AI</p>
                <p className="text-xs text-muted-foreground">Command Center</p>
              </div>
            ) : null}
          </div>
          <Button variant="ghost" size="icon" onClick={() => setCollapsed((value) => !value)} aria-label="Collapse sidebar">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="mt-5 space-y-2">
          {navItems.map((item) => {
            const active = !item.disabled && isNavActive(pathname, item.href);
            const className = cn(
              'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-all duration-200',
              active
                ? 'bg-primary/14 text-foreground shadow-[0_0_0_1px_rgba(0,174,239,0.18)]'
                : item.disabled
                  ? 'cursor-not-allowed text-muted-foreground/50'
                  : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
            );

            if (item.disabled) {
              return (
                <button key={item.label} type="button" disabled className={className}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed ? <span>{item.label}</span> : null}
                </button>
              );
            }

            return (
              <Link key={item.label} href={item.href} className={className} aria-current={active ? 'page' : undefined}>
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-[1.4rem] border border-border/70 bg-card/90 p-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-muted-foreground">Operational mode</p>
          {!collapsed ? <p className="mt-2 text-sm leading-6 text-muted-foreground">Live stadium monitoring, AI guidance, and incident coordination.</p> : null}
        </div>
      </motion.aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-[color:var(--surface)]/90 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-sm font-semibold text-primary lg:hidden">SP</div>
              <div className="hidden items-center gap-3 lg:flex">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-sm font-semibold text-primary">SP</div>
                <div>
                  <p className="font-heading text-xl font-semibold tracking-tight text-foreground">StadiumPilot AI</p>
                  <p className="text-xs text-muted-foreground">FIFA World Cup 2026 Operations Command Center</p>
                </div>
              </div>
              <Badge variant="success" className="hidden lg:inline-flex">Live Match 67:12</Badge>
            </div>

            <div className="flex items-center gap-2 lg:gap-3">
              {preferences.weatherWidgetEnabled ? (
                <div className="hidden items-center gap-3 rounded-full border border-border/70 bg-[color:var(--surface-muted)] px-4 py-2 xl:flex">
                  <CloudSun className="h-4 w-4 text-primary" />
                  <span className="text-sm text-foreground/80">{dashboard.weather.condition}</span>
                  <span className="text-sm text-muted-foreground">{dashboard.weather.temperature}</span>
                </div>
              ) : null}
              <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-card/80 px-4 py-2 xl:flex">
                <Clock3 className="h-4 w-4 text-[#28C76F]" />
                <span className="text-sm text-foreground/80">{clock || '00:00'}</span>
              </div>
              <Badge variant={preferences.liveDataEnabled ? 'success' : 'warning'} className="hidden md:inline-flex">
                {preferences.liveDataEnabled ? 'Live data active' : 'Live data paused'}
              </Badge>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationsOpen((value) => !value)}
                  className="relative flex h-11 w-11 items-center justify-center rounded-full border border-border/70 bg-card/80 text-foreground/80 transition-all duration-200 hover:border-primary/25 hover:bg-muted/70 hover:text-foreground"
                  aria-label="Open notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 ? <span className="absolute right-1.5 top-1.5 min-w-5 rounded-full bg-[#EA5455] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">{unreadCount > 9 ? '9+' : unreadCount}</span> : null}
                </button>
                {notificationsOpen ? (
                  <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} role="dialog" aria-label="Operations alerts" aria-modal="false" className="absolute right-0 top-[calc(100%+0.75rem)] z-30 w-[360px] max-w-[calc(100vw-2rem)] rounded-[1.5rem] border border-border/70 bg-[color:var(--surface-elevated)]/95 p-4 shadow-[0_24px_90px_rgba(2,8,23,0.24)] backdrop-blur-xl">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">Operations alerts</p>
                        <p className="mt-1 text-sm text-foreground">{unreadCount} unread</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={markAllRead} className="rounded-full border border-border/70 px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                          Mark all read
                        </button>
                        <button type="button" onClick={clearAll} className="rounded-full border border-destructive/25 px-3 py-1.5 text-xs font-medium text-[#ff9da2] transition hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                          Clear all
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {notifications.length === 0 ? (
                        <div className="rounded-[1.2rem] border border-border/70 bg-card/80 p-4 text-sm text-muted-foreground">
                          No active alerts. The control room is calm.
                        </div>
                      ) : null}
                      {notifications.map((item) => {
                        const iconMap: Record<NotificationItem['category'], typeof AlertTriangle> = {
                          Crowd: AlertTriangle,
                          Security: ShieldAlert,
                          Medical: HeartPulse,
                          Transport: Bus,
                          Weather: CloudSun,
                          AI: Sparkles,
                        };
                        const Icon = iconMap[item.category];
                        return (
                          <div key={item.id} className={`rounded-[1.2rem] border p-3 transition ${item.unread ? 'border-primary/20 bg-primary/10' : 'border-border/70 bg-card/80'}`}>
                            <div className="flex items-start gap-3">
                              <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${toneClasses[item.tone]}`}>
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.body}</p>
                                  </div>
                                  {item.unread ? <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#00AEEF]" /> : null}
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                  <Badge variant="outline" className="border-border/70 bg-transparent text-[10px]">
                                    {item.category}
                                  </Badge>
                                  <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{item.time}</span>
                                </div>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <button type="button" onClick={() => markOneRead(item.id)} className="flex items-center gap-1.5 rounded-full border border-border/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                                <CheckCheck className="h-3.5 w-3.5" />
                                {item.unread ? 'Mark read' : 'Read'}
                              </button>
                              <button type="button" onClick={() => markOneRead(item.id)} className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" aria-label="Dismiss notification">
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <UserCircle2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Venue Organizer</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Venue Organizer Profile</DialogTitle>
                    <DialogDescription>Shift lead for the active stadium control desk.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Role</p>
                      <p className="mt-2 text-sm text-foreground/80">Venue Organizer</p>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-muted/40 p-4">
                      <p className="text-[11px] uppercase tracking-[0.26em] text-muted-foreground">Command desk</p>
                      <p className="mt-2 text-sm text-foreground/80">Main control room - West Stand</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 lg:px-8 lg:py-8">
          <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
