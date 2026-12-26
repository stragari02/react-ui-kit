'use client';
/**
 * Agenda con aspecto de gestor de proyectos: semana, mes y día. Cada evento es una tarea con
 * código (KAL-14), estado y responsable; al tocarla se abre su ficha al costado.
 *
 * - Varias agendas (entregas, llamadas…) que se prenden y apagan.
 * - Eventos de todo el día y eventos que se cruzan (se ponen lado a lado).
 * - Filtros: "solo mías", por estado y por texto.
 * - En pantallas angostas la semana se muestra como la lista del día elegido.
 * - Teclado: todo son botones; Esc cierra la ficha.
 *
 * Las fechas se escriben sin zona horaria ("2026-12-16T10:00") y se muestran tal cual.
 */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils';

export type CalendarStatus = 'todo' | 'doing' | 'done';
export type CalendarView = 'day' | 'week' | 'month';

export type CalendarSource = { id: string; label: string; color: string };

export type CalendarEvent = {
  id: string;
  /** Código de tarea: KAL-14. */
  key?: string;
  title: string;
  /** id de la agenda a la que pertenece. */
  calendar: string;
  /** "2026-12-16T10:00" o, si es de todo el día, "2026-12-16". */
  start: string;
  end?: string;
  allDay?: boolean;
  status?: CalendarStatus;
  /** Nombre del responsable (se muestran sus iniciales). */
  assignee?: string;
  /** Para el filtro "solo mías". */
  mine?: boolean;
  details?: { label: string; value: string }[];
};

/** Texto con cantidad: `one` cuando es 1 y `other` para el resto; {n} se cambia por el número. */
export type CountLabel = { one: string; other: string };

/** Arma el texto con la forma correcta según la cantidad. */
function countText(label: CountLabel, n: number) {
  return (n === 1 ? label.one : label.other).replace('{n}', String(n));
}

export type CalendarLabels = {
  calendars: string;
  /** Menú de adorno de la barra lateral (el que se marca como actual lo dice `activeNav`). */
  nav: string[];
  search: string;
  today: string;
  previous: string;
  next: string;
  views: Record<CalendarView, string>;
  viewLabel: string;
  filters: string;
  onlyMine: string;
  status: Record<CalendarStatus, string>;
  statusLabel: string;
  allDay: string;
  now: string;
  close: string;
  markDone: string;
  reopen: string;
  noEvents: string;
  /** "+{n} más": {n} se cambia por la cantidad. */
  more: string;
  /** Cuántas tareas tiene un día, para lectores de pantalla en el mes del celular. Una frase para 1 y otra para varias ("{n} tareas"). */
  dayCount?: CountLabel;
  assignee: string;
  when: string;
  breadcrumb: string[];
};

export type CalendarProps = {
  /** Idioma para los nombres de días y meses ("es", "en"). */
  locale: string;
  labels: CalendarLabels;
  sources: CalendarSource[];
  events: CalendarEvent[];
  /** Día que se muestra al abrir ("2026-12-16"). */
  initialDate: string;
  initialView?: CalendarView;
  /**
   * Si se da, los eventos se escribieron para la semana de esta fecha: al abrir la página
   * se mueven a la semana actual y se muestra hoy.
   */
  shiftFrom?: string;
  workspace?: string;
  /** Qué elemento del menú lateral está marcado (por defecto, el penúltimo: "Agenda"). */
  activeNav?: number;
  /** Botón "+ Crear": un enlace (por ejemplo a WhatsApp en una demo) o una acción. */
  create?: { label: string; href: string } | { label: string; onClick(): void };
  /** Si se da, "Marcar como hecha" / "Reabrir" avisan el cambio para guardarlo. */
  onStatusChange?(id: string, status: CalendarStatus): void;
  /** Botones extra en la ficha de la tarea (Editar, Borrar…). */
  panelActions?(event: CalendarEvent): ReactNode;
  /** Mostrar la barra lateral con agendas y menú (por defecto, sí). */
  sidebar?: boolean;
  startHour?: number;
  endHour?: number;
  className?: string;
};

/* ------------------------------------------------------------ Fechas */

const DAY_MS = 86_400_000;

/** Día como número entero (días desde 1970), sin zonas horarias. */
function dayNumber(value: string): number {
  const [y = 1970, m = 1, d = 1] = value.slice(0, 10).split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}
function minutesOf(value: string | undefined): number | undefined {
  if (!value || value.length < 16) return undefined;
  return Number(value.slice(11, 13)) * 60 + Number(value.slice(14, 16));
}
function dateOf(day: number): Date {
  return new Date(day * DAY_MS);
}
/** Lunes de la semana del día (0 = lunes). */
function mondayOf(day: number): number {
  const weekday = (dateOf(day).getUTCDay() + 6) % 7;
  return day - weekday;
}
function todayNumber(): number {
  const now = new Date();
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS);
}
/** Formato de fecha con espacios normales (el servidor y el navegador a veces usan espacios distintos). */
function fmt(locale: string, options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
  return { format: (date: Date) => format.format(date).replace(/[\u00a0\u2009\u202f]/g, ' ') };
}
function hhmm(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

/* ------------------------------------------------------------ Eventos */

type Placed = CalendarEvent & { day: number; from: number; to: number; col: number; cols: number };

/** Acomoda los eventos de un día: los que se cruzan se reparten en columnas. */
function layoutDay(events: Placed[]): Placed[] {
  const sorted = [...events].sort((a, b) => a.from - b.from || b.to - a.to);
  const result: Placed[] = [];
  let group: Placed[] = [];
  let groupEnd = -1;
  const flush = () => {
    const columns: number[] = [];
    for (const event of group) {
      let col = columns.findIndex((end) => end <= event.from);
      if (col === -1) col = columns.length;
      columns[col] = event.to;
      event.col = col;
    }
    for (const event of group) event.cols = columns.length;
    result.push(...group);
    group = [];
  };
  for (const event of sorted) {
    if (group.length > 0 && event.from >= groupEnd) flush();
    group.push({ ...event });
    groupEnd = Math.max(groupEnd, event.to);
  }
  if (group.length > 0) flush();
  return result;
}

/* ------------------------------------------------------------ Componente */

export function Calendar({
  locale,
  labels,
  sources,
  events,
  initialDate,
  initialView = 'week',
  shiftFrom,
  workspace,
  activeNav,
  create,
  onStatusChange,
  panelActions,
  sidebar = true,
  startHour = 8,
  endHour = 19,
  className,
}: CalendarProps) {
  const [anchor, setAnchor] = useState(() => dayNumber(initialDate));
  const [offset, setOffset] = useState(0);
  const [today, setToday] = useState<number | null>(null);
  const [nowMinutes, setNowMinutes] = useState<number | null>(null);
  const [view, setView] = useState<CalendarView>(initialView);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [onlyMine, setOnlyMine] = useState(false);
  const [statuses, setStatuses] = useState<Set<CalendarStatus>>(() => new Set());
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [changed, setChanged] = useState<Record<string, CalendarStatus>>({});
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const panelTitleId = `${useId()}-panel-title`;
  const lastTrigger = useRef<HTMLElement | null>(null);

  // La hora real solo se conoce en el navegador: se ajusta después de abrir la página.
  useEffect(() => {
    const current = todayNumber();
    setToday(current);
    if (shiftFrom) {
      setOffset(mondayOf(current) - mondayOf(dayNumber(shiftFrom)));
      setAnchor(current);
    }
    const tick = () => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    };
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, [shiftFrom]);

  const colorOf = useMemo(() => new Map(sources.map((source) => [source.id, source.color])), [sources]);

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return events
      .map((event) => ({ ...event, status: changed[event.id] ?? event.status }))
      .filter((event) => !hidden.has(event.calendar))
      .filter((event) => !onlyMine || event.mine)
      .filter((event) => statuses.size === 0 || (event.status && statuses.has(event.status)))
      .filter((event) => !text || `${event.key ?? ''} ${event.title}`.toLowerCase().includes(text))
      .map((event) => {
        const day = dayNumber(event.start) + offset;
        const from = minutesOf(event.start) ?? 0;
        const to = minutesOf(event.end) ?? from + 60;
        return { ...event, day, from, to: Math.max(to, from + 30), col: 0, cols: 1 } satisfies Placed;
      });
  }, [events, changed, hidden, onlyMine, statuses, query, offset]);

  const selected = visible.find((event) => event.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) panelTitle.current?.focus();
  }, [selected]);

  const closePanel = () => {
    setSelectedId(null);
    lastTrigger.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && selectedId) {
      event.stopPropagation();
      closePanel();
    }
  };

  const open = (id: string, trigger: HTMLElement) => {
    lastTrigger.current = trigger;
    setSelectedId(id);
  };

  // Qué días se ven
  const weekStart = mondayOf(anchor);
  const weekDays = Array.from({ length: 7 }, (_, i) => weekStart + i);
  const move = (direction: -1 | 1) => {
    if (view === 'day') setAnchor((day) => day + direction);
    else if (view === 'week') setAnchor((day) => day + direction * 7);
    else {
      const date = dateOf(anchor);
      setAnchor(Math.round(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + direction, 1) / DAY_MS));
    }
  };

  const title =
    view === 'month'
      ? fmt(locale, { month: 'long', year: 'numeric' }).format(dateOf(anchor))
      : view === 'week'
        ? `${fmt(locale, { day: 'numeric', month: 'short' }).format(dateOf(weekDays[0]!))} – ${fmt(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(dateOf(weekDays[6]!))}`
        : fmt(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(dateOf(anchor));

  const toggle = <T,>(set: Set<T>, value: T) => {
    const copy = new Set(set);
    if (copy.has(value)) copy.delete(value);
    else copy.add(value);
    return copy;
  };

  const eventsOn = (day: number) => visible.filter((event) => event.day === day);
  const range = (endHour - startHour) * 60;

  const chip = (event: Placed, mode: 'grid' | 'list' | 'month') => {
    const color = colorOf.get(event.calendar) ?? 'currentColor';
    const style = {
      '--ui-cal-color': color,
      ...(mode === 'grid'
        ? {
            '--ui-cal-top': `${(Math.max(event.from - startHour * 60, 0) / range) * 100}%`,
            '--ui-cal-height': `${((Math.min(event.to, endHour * 60) - Math.max(event.from, startHour * 60)) / range) * 100}%`,
            '--ui-cal-col': event.col,
            '--ui-cal-cols': event.cols,
          }
        : {}),
    } as CSSProperties;
    const time = event.allDay ? labels.allDay : `${hhmm(event.from)}–${hhmm(event.to)}`;
    return (
      <button
        key={event.id}
        type="button"
        className="ui-cal-event"
        data-mode={mode}
        data-status={event.status}
        aria-pressed={selectedId === event.id}
        style={style}
        onClick={(e) => open(event.id, e.currentTarget)}
      >
        <span className="ui-cal-key">
          {event.key ? <span>{event.key}</span> : null}
          {mode !== 'month' ? <span className="ui-cal-time">{time}</span> : null}
        </span>
        <span className="ui-cal-title">{event.title}</span>
        {mode !== 'month' && (event.status || event.assignee) ? (
          <span className="ui-cal-foot">
            {event.status ? (
              <span className="ui-cal-lozenge" data-status={event.status}>
                {labels.status[event.status]}
              </span>
            ) : null}
            {event.assignee ? (
              <span className="ui-cal-avatar" title={event.assignee} aria-label={`${labels.assignee}: ${event.assignee}`}>
                {initials(event.assignee)}
              </span>
            ) : null}
          </span>
        ) : null}
      </button>
    );
  };

  const dayList = (day: number) => {
    const list = eventsOn(day).sort((a, b) => Number(Boolean(b.allDay)) - Number(Boolean(a.allDay)) || a.from - b.from);
    return list.length > 0 ? (
      <div className="ui-cal-list">{list.map((event) => chip(event, 'list'))}</div>
    ) : (
      <p className="ui-cal-empty">{labels.noEvents}</p>
    );
  };

  const weekdayShort = fmt(locale, { weekday: 'short' });
  const dayNum = fmt(locale, { day: 'numeric' });

  return (
    <div className={cx('ui-cal', className)} data-view={view} data-sidebar={sidebar ? undefined : 'off'} onKeyDown={onKeyDown}>
      <aside className="ui-cal-side">
        {workspace ? (
          <p className="ui-cal-workspace">
            <span aria-hidden="true" />
            {workspace}
          </p>
        ) : null}
        <ul className="ui-cal-nav" role="list" aria-hidden="true">
          {labels.nav.map((item, index) => (
            <li key={item} data-active={index === (activeNav ?? labels.nav.length - 2) ? '' : undefined}>
              {item}
            </li>
          ))}
        </ul>
        <fieldset className="ui-cal-sources">
          <legend>{labels.calendars}</legend>
          {sources.map((source) => (
            <label key={source.id} style={{ '--ui-cal-color': source.color } as CSSProperties}>
              <input type="checkbox" checked={!hidden.has(source.id)} onChange={() => setHidden((set) => toggle(set, source.id))} />
              <span>{source.label}</span>
            </label>
          ))}
        </fieldset>
      </aside>

      <div className="ui-cal-main">
        <div className="ui-cal-top">
          <input
            type="search"
            className="ui-cal-search"
            placeholder={labels.search}
            aria-label={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {create && 'href' in create ? (
            <a className="ui-cal-create" href={create.href} target="_blank" rel="noopener noreferrer">
              + {create.label}
            </a>
          ) : null}
          {create && 'onClick' in create ? (
            <button type="button" className="ui-cal-create" onClick={create.onClick}>
              + {create.label}
            </button>
          ) : null}
        </div>

        <div className="ui-cal-head">
          <p className="ui-cal-crumbs">{labels.breadcrumb.join(' / ')}</p>
          <p className="ui-cal-heading" aria-live="polite">
            {title}
          </p>
        </div>

        <div className="ui-cal-toolbar" role="toolbar" aria-label={labels.filters}>
          <button type="button" className="ui-cal-chip" aria-pressed={onlyMine} onClick={() => setOnlyMine((v) => !v)}>
            {labels.onlyMine}
          </button>
          {(['todo', 'doing', 'done'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className="ui-cal-chip"
              data-status={status}
              aria-pressed={statuses.has(status)}
              onClick={() => setStatuses((set) => toggle(set, status))}
            >
              {labels.status[status]}
            </button>
          ))}
          <span className="ui-cal-move">
            <button type="button" className="ui-cal-chip" aria-label={labels.previous} onClick={() => move(-1)}>
              ‹
            </button>
            <button type="button" className="ui-cal-chip" onClick={() => setAnchor(today ?? dayNumber(initialDate))}>
              {labels.today}
            </button>
            <button type="button" className="ui-cal-chip" aria-label={labels.next} onClick={() => move(1)}>
              ›
            </button>
          </span>
          <span className="ui-cal-views" role="group" aria-label={labels.viewLabel}>
            {(['day', 'week', 'month'] as const).map((name) => (
              <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>
                {labels.views[name]}
              </button>
            ))}
          </span>
        </div>

        {view === 'week' ? (
          <>
            <div className="ui-cal-week" style={{ '--ui-cal-hours': endHour - startHour } as CSSProperties}>
              <div className="ui-cal-corner" />
              {weekDays.map((day) => (
                <div key={day} className="ui-cal-dayhead" data-today={day === today ? '' : undefined}>
                  <span>{weekdayShort.format(dateOf(day))}</span>
                  <b>{dayNum.format(dateOf(day))}</b>
                </div>
              ))}
              <div className="ui-cal-allday-label">{labels.allDay}</div>
              {weekDays.map((day) => (
                <div key={day} className="ui-cal-allday">
                  {eventsOn(day)
                    .filter((event) => event.allDay)
                    .map((event) => chip(event, 'month'))}
                </div>
              ))}
              <div className="ui-cal-hourlabels" aria-hidden="true">
                {Array.from({ length: endHour - startHour }, (_, i) => (
                  <span key={i}>{hhmm((startHour + i) * 60)}</span>
                ))}
              </div>
              {weekDays.map((day) => (
                <div key={day} className="ui-cal-daycol" aria-label={fmt(locale, { weekday: 'long', day: 'numeric' }).format(dateOf(day))} role="group">
                  {layoutDay(eventsOn(day).filter((event) => !event.allDay)).map((event) => chip(event, 'grid'))}
                  {day === today && nowMinutes !== null && nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60 ? (
                    <span
                      className="ui-cal-now"
                      style={{ '--ui-cal-top': `${((nowMinutes - startHour * 60) / range) * 100}%` } as CSSProperties}
                      aria-label={`${labels.now} ${hhmm(nowMinutes)}`}
                    />
                  ) : null}
                </div>
              ))}
            </div>
            {/* En pantallas angostas: tira de días + lista del día elegido */}
            <div className="ui-cal-compact">
              <DayStrip days={weekDays} anchor={anchor} today={today} locale={locale} onPick={setAnchor} />
              {dayList(anchor)}
            </div>
          </>
        ) : null}

        {view === 'day' ? (
          <div className="ui-cal-dayview">
            <DayStrip days={weekDays} anchor={anchor} today={today} locale={locale} onPick={setAnchor} />
            {dayList(anchor)}
          </div>
        ) : null}

        {view === 'month' ? (
          <MonthGrid
            anchor={anchor}
            today={today}
            locale={locale}
            eventsOn={eventsOn}
            more={labels.more}
            dayCount={labels.dayCount}
            colorOf={colorOf}
            chip={(event) => chip(event, 'month')}
            onPickDay={(day) => {
              setAnchor(day);
              setView('day');
            }}
          />
        ) : null}
      </div>

      {selected ? (
        <aside className="ui-cal-panel" aria-labelledby={panelTitleId} style={{ '--ui-cal-color': colorOf.get(selected.calendar) } as CSSProperties}>
          <div className="ui-cal-panel-top">
            <span className="ui-cal-key">{selected.key}</span>
            <button type="button" className="ui-cal-close" onClick={closePanel}>
              <span aria-hidden="true">×</span>
              <span className="ui-visually-hidden">{labels.close}</span>
            </button>
          </div>
          <h3 id={panelTitleId} ref={panelTitle} tabIndex={-1}>
            {selected.title}
          </h3>
          <dl>
            {selected.status ? (
              <div>
                <dt>{labels.statusLabel}</dt>
                <dd>
                  <span className="ui-cal-lozenge" data-status={selected.status}>
                    {labels.status[selected.status]}
                  </span>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>{labels.when}</dt>
              <dd>
                {fmt(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(dateOf(selected.day))}
                {selected.allDay ? ` · ${labels.allDay}` : ` · ${hhmm(selected.from)}–${hhmm(selected.to)}`}
              </dd>
            </div>
            {selected.assignee ? (
              <div>
                <dt>{labels.assignee}</dt>
                <dd>{selected.assignee}</dd>
              </div>
            ) : null}
            {selected.details?.map((detail) => (
              <div key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
          <div className="ui-cal-panel-actions">
            {selected.status ? (
              <button
                type="button"
                className="ui-cal-chip"
                onClick={() => {
                  const next: CalendarStatus = selected.status === 'done' ? 'todo' : 'done';
                  setChanged((map) => ({ ...map, [selected.id]: next }));
                  onStatusChange?.(selected.id, next);
                }}
              >
                {selected.status === 'done' ? labels.reopen : labels.markDone}
              </button>
            ) : null}
            {panelActions?.(events.find((event) => event.id === selected.id) ?? selected)}
          </div>
        </aside>
      ) : null}
    </div>
  );
}

function DayStrip({
  days,
  anchor,
  today,
  locale,
  onPick,
}: {
  days: number[];
  anchor: number;
  today: number | null;
  locale: string;
  onPick: (day: number) => void;
}) {
  const weekday = fmt(locale, { weekday: 'short' });
  const num = fmt(locale, { day: 'numeric' });
  const full = fmt(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="ui-cal-strip" role="group">
      {days.map((day) => (
        <button
          key={day}
          type="button"
          aria-pressed={day === anchor}
          aria-label={full.format(dateOf(day))}
          data-today={day === today ? '' : undefined}
          onClick={() => onPick(day)}
        >
          <span>{weekday.format(dateOf(day))}</span>
          <b>{num.format(dateOf(day))}</b>
        </button>
      ))}
    </div>
  );
}

function MonthGrid({
  anchor,
  today,
  locale,
  eventsOn,
  more,
  dayCount,
  colorOf,
  chip,
  onPickDay,
}: {
  anchor: number;
  today: number | null;
  locale: string;
  eventsOn: (day: number) => Placed[];
  /** "+{n} más": {n} se cambia por la cantidad. */
  more: string;
  dayCount?: CountLabel;
  colorOf: Map<string, string>;
  chip: (event: Placed) => ReactNode;
  onPickDay: (day: number) => void;
}) {
  const date = dateOf(anchor);
  const month = date.getUTCMonth();
  const first = Math.round(Date.UTC(date.getUTCFullYear(), month, 1) / DAY_MS);
  const start = mondayOf(first);
  const days = Array.from({ length: 42 }, (_, i) => start + i);
  const weekday = fmt(locale, { weekday: 'short' });
  const full = fmt(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="ui-cal-month">
      {days.slice(0, 7).map((day) => (
        <span key={`h${day}`} className="ui-cal-monthhead">
          {weekday.format(dateOf(day))}
        </span>
      ))}
      {days.map((day) => {
        const list = eventsOn(day).sort((a, b) => a.from - b.from);
        const outside = dateOf(day).getUTCMonth() !== month;
        return (
          <div key={day} className="ui-cal-cell" data-outside={outside ? '' : undefined} data-today={day === today ? '' : undefined}>
            <button
              type="button"
              className="ui-cal-cellday"
              aria-label={list.length > 0 && dayCount ? `${full.format(dateOf(day))}, ${countText(dayCount, list.length)}` : full.format(dateOf(day))}
              onClick={() => onPickDay(day)}
            >
              {dateOf(day).getUTCDate()}
            </button>
            {list.length > 0 ? (
              <span className="ui-cal-dots" aria-hidden="true">
                {list.slice(0, 6).map((event) => (
                  <span key={event.id} style={{ '--ui-cal-color': colorOf.get(event.calendar) } as CSSProperties} />
                ))}
              </span>
            ) : null}
            {list.slice(0, 2).map((event) => chip(event))}
            {list.length > 2 ? (
              <button type="button" className="ui-cal-more" onClick={() => onPickDay(day)}>
                {more.replace('{n}', String(list.length - 2))}
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
