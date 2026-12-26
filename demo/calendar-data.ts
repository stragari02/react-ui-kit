import type { CalendarEvent, CalendarLabels, CalendarSource } from '../src';

export const labels: CalendarLabels = {
  calendars: 'Calendars',
  nav: ['Board', 'Calendar', 'Reports'],
  search: 'Search tasks',
  today: 'Today',
  previous: 'Previous',
  next: 'Next',
  views: { day: 'Day', week: 'Week', month: 'Month' },
  viewLabel: 'View',
  filters: 'Filters',
  onlyMine: 'Only mine',
  status: { todo: 'To do', doing: 'In progress', done: 'Done' },
  statusLabel: 'Status',
  allDay: 'All day',
  now: 'Now',
  close: 'Close',
  markDone: 'Mark as done',
  reopen: 'Reopen',
  noEvents: 'No tasks',
  more: '+{n} more',
  dayCount: { one: '{n} task', other: '{n} tasks' },
  assignee: 'Assignee',
  when: 'When',
  breadcrumb: ['Projects', 'Demo'],
};

export const sources: CalendarSource[] = [
  { id: 'dev', label: 'Development', color: '#0d9488' },
  { id: 'calls', label: 'Calls', color: '#d97706' },
];

/** Escritos para la semana del 14 de diciembre de 2026; el calendario los mueve a la semana actual. */
export const events: CalendarEvent[] = [
  { id: '1', key: 'UI-12', title: 'Dialog focus return', calendar: 'dev', start: '2026-12-14T09:00', end: '2026-12-14T11:00', status: 'done', assignee: 'Ana Rojas' },
  { id: '2', key: 'UI-14', title: 'Theme contrast review', calendar: 'dev', start: '2026-12-15T10:00', end: '2026-12-15T12:30', status: 'doing', assignee: 'Luis Vega', mine: true },
  { id: '3', title: 'Design sync', calendar: 'calls', start: '2026-12-15T11:00', end: '2026-12-15T12:00', assignee: 'Ana Rojas' },
  { id: '4', key: 'UI-15', title: 'Release notes', calendar: 'dev', start: '2026-12-17', allDay: true, status: 'todo', mine: true },
  { id: '5', title: 'Demo call', calendar: 'calls', start: '2026-12-18T15:00', end: '2026-12-18T16:00', status: 'todo', assignee: 'Luis Vega' },
];
