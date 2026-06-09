'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { useAuthStore, useNotificationStore } from './stores';
import { Permission } from './types';

// Hook for checking permissions
export function usePermission(permission: Permission): boolean {
  const hasPermission = useAuthStore(state => state.hasPermission);
  return hasPermission(permission);
}

// Hook for checking multiple permissions
export function usePermissions(permissions: Permission[]): boolean[] {
  const hasPermission = useAuthStore(state => state.hasPermission);
  return permissions.map(p => hasPermission(p));
}

// Hook for animated count-up numbers
export function useCountUp(end: number, duration: number = 2000): number {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));
      
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [end, duration]);

  return count;
}

// Hook for keyboard shortcuts
export function useKeyboardShortcut(
  key: string,
  callback: () => void,
  modifiers: { ctrl?: boolean; shift?: boolean; meta?: boolean } = {}
) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const { ctrl, shift, meta } = modifiers;
      if (
        e.key.toLowerCase() === key.toLowerCase() &&
        (!ctrl || e.ctrlKey) &&
        (!shift || e.shiftKey) &&
        (!meta || e.metaKey)
      ) {
        e.preventDefault();
        callback();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, callback, modifiers]);
}

// Hook for real-time simulation (mimics WebSocket events)
export function useRealTimeSimulation() {
  const addNotification = useNotificationStore(state => state.addNotification);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    if (!user) return;

    const messages = [
      { type: 'task' as const, title: 'Task Updated', message: 'Database Migration Scripts moved to Review' },
      { type: 'success' as const, title: 'Build Complete', message: 'CI/CD pipeline completed successfully' },
      { type: 'info' as const, title: 'New Comment', message: 'Emily added a comment on Mobile UI Wireframes' },
      { type: 'warning' as const, title: 'Deadline Alert', message: 'API Gateway Implementation due in 3 days' },
      { type: 'message' as const, title: 'Message', message: 'Marcus: Great work on the design system!' }
    ];

    const interval = setInterval(() => {
      // 20% chance of new notification every 30 seconds
      if (Math.random() < 0.2) {
        const msg = messages[Math.floor(Math.random() * messages.length)];
        addNotification({
          ...msg,
          read: false,
          userId: user.id
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [user, addNotification]);
}

// Hook for debounced search
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// Hook for detecting click outside
export function useClickOutside(ref: React.RefObject<HTMLElement | null>, callback: () => void) {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        callback();
      }
    };

    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [ref, callback]);
}

// Hook for window resize
export function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

// Hook for local storage
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value: T) => {
    try {
      setStoredValue(value);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }, [key]);

  return [storedValue, setValue];
}

// Hook for intersection observer (for animations)
export function useInView(threshold: number = 0.1) {
  const [isInView, setIsInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isInView };
}
