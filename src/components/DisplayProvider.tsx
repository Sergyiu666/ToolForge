import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'toolforge-display-style';
const DisplayContext = createContext({ bento: false, toggle: () => {} });

export function DisplayProvider({ children }: { children: ReactNode }) {
  const [bento, setBento] = useState(false);
  useEffect(() => {
    try { setBento(localStorage.getItem(STORAGE_KEY) === 'bento'); } catch { /* Optional preference. */ }
    const sync = (event: StorageEvent) => { if (event.key === STORAGE_KEY) setBento(event.newValue === 'bento'); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const toggle = () => {
    const next = !bento;
    setBento(next);
    try { localStorage.setItem(STORAGE_KEY, next ? 'bento' : 'classic'); } catch { /* Still works in memory. */ }
  };
  return <DisplayContext.Provider value={{ bento, toggle }}><div data-display-style={bento ? 'bento' : 'classic'}>{children}</div></DisplayContext.Provider>;
}

export const useDisplay = () => useContext(DisplayContext);