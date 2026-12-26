import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, Calendar, Field, Input, ToastProvider, themeAttributes, useToast } from '../src';
import { events, labels, sources } from '../demo/calendar-data';

describe('Button', () => {
  it('is type=button by default so it never submits a form by accident', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('type')).toBe('button');
  });
  it('renders as a link with `as`', () => {
    render(<Button as="a" href="/x">Go</Button>);
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link.getAttribute('href')).toBe('/x');
    expect(link.hasAttribute('type')).toBe(false);
  });
});

describe('Field', () => {
  it('connects label, hint and error to the control', () => {
    render(
      <Field label="Email" hint="Work email" error="Required">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText('Email');
    const described = input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(['Work email', 'Required']);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('Toast', () => {
  afterEach(() => vi.useRealTimers());
  const Trigger = ({ onExpire, onAction }: { onExpire(): void; onAction(): void }) => {
    const toast = useToast();
    return <button onClick={() => toast.show({ message: 'Deleted', duration: 3000, onExpire, action: { label: 'Undo', onAction } })}>go</button>;
  };
  const setup = () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const onAction = vi.fn();
    const view = render(
      <ToastProvider labels={{ region: 'Notices', close: 'Close', actionsAvailable: 'Action available' }}>
        <Trigger onExpire={onExpire} onAction={onAction} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('go'));
    return { onExpire, onAction, toasts: () => view.container.querySelectorAll('[data-toast-id]') };
  };
  it('expires after its duration', () => {
    const { onExpire, toasts } = setup();
    expect(toasts()).toHaveLength(1);
    act(() => void vi.advanceTimersByTime(3000));
    expect(toasts()).toHaveLength(0);
    expect(onExpire).toHaveBeenCalledOnce();
  });
  it('does not expire when the action is used', () => {
    const { onExpire, onAction, toasts } = setup();
    fireEvent.click(screen.getByText('Undo'));
    act(() => void vi.advanceTimersByTime(5000));
    expect(toasts()).toHaveLength(0);
    expect(onAction).toHaveBeenCalledOnce();
    expect(onExpire).not.toHaveBeenCalled();
  });
});

describe('Calendar', () => {
  const setup = (onStatusChange = vi.fn()) => {
    const view = render(<Calendar locale="en" labels={labels} sources={sources} events={events} initialDate="2026-12-15" onStatusChange={onStatusChange} />);
    const count = () => new Set([...view.container.querySelectorAll('.ui-cal-event .ui-cal-title')].map((el) => el.textContent)).size;
    return { ...view, count, onStatusChange };
  };
  it('filters by text and by calendar', () => {
    const { count } = setup();
    expect(count()).toBe(5);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'contrast' } });
    expect(count()).toBe(1);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    fireEvent.click(screen.getByLabelText('Calls'));
    expect(count()).toBe(3);
  });
  it('places overlapping events in separate columns', () => {
    const { container } = setup();
    const columns = ['Theme contrast review', 'Design sync'].map((title) => {
      const el = [...container.querySelectorAll<HTMLElement>('.ui-cal-event[data-mode="grid"]')].find((node) => node.textContent?.includes(title))!;
      return [el.style.getPropertyValue('--ui-cal-col'), el.style.getPropertyValue('--ui-cal-cols')];
    });
    expect(columns).toEqual([['0', '2'], ['1', '2']]);
  });
  it('reports a status change from the side panel', () => {
    const { container, onStatusChange } = setup();
    const event = [...container.querySelectorAll<HTMLElement>('.ui-cal-event')].find((node) => node.textContent?.includes('contrast'))!;
    fireEvent.click(event);
    fireEvent.click(within(container).getByRole('button', { name: 'Mark as done' }));
    expect(onStatusChange).toHaveBeenCalledWith('2', 'done');
  });
});

it('themeAttributes fills in the defaults', () => {
  expect(themeAttributes({ theme: 'atlas' })).toEqual({ 'data-theme': 'atlas', 'data-mode': 'system', 'data-motion': 'full' });
});
