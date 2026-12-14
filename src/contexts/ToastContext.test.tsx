import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { useToast } from '../hooks/useToast';
import { ToastProvider } from './ToastContext';

it('evicts the oldest toasts in a burst and removes each after its exit animation', () => {
  vi.useFakeTimers();
  const root = createRoot(document.createElement('div'));
  let api!: ReturnType<typeof useToast>;
  function Observer() {
    api = useToast();
    return null;
  }
  try {
    flushSync(() => root.render(<ToastProvider><Observer /></ToastProvider>));
    flushSync(() => {
      for (let i = 1; i <= 7; i++) api.info(String(i));
    });
    expect(api.toasts.filter(t => t.exiting).map(t => t.message)).toEqual(['1', '2']);
    flushSync(() => { vi.advanceTimersByTime(150); });
    flushSync(() => api.removeToast(api.toasts[2].id));
    flushSync(() => { vi.advanceTimersByTime(150); });
    expect(api.toasts.map(t => t.message)).toEqual(['3', '4', '5', '6', '7']);
    expect(api.toasts[0].exiting).toBe(true);
    flushSync(() => { vi.advanceTimersByTime(150); });
    expect(api.toasts.map(t => t.message)).toEqual(['4', '5', '6', '7']);
  } finally {
    flushSync(() => root.unmount());
    vi.useRealTimers();
  }
});
