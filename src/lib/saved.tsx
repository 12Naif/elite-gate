import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchSavedIds, toggleSaved } from './data';
import { useSession } from './session';

const Ctx = createContext<{ ids: Set<string>; isSaved: (id: string) => boolean; toggle: (id: string) => void }>({
  ids: new Set(), isSaved: () => false, toggle: () => {},
});

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => { if (session) fetchSavedIds().then(x => setIds(new Set(x))); else setIds(new Set()); }, [session?.user.id]);
  const toggle = useCallback((id: string) => {
    setIds(prev => {
      const next = new Set(prev); const on = !next.has(id);
      on ? next.add(id) : next.delete(id);
      toggleSaved(id, on).catch(() => setIds(prev)); // revert on failure
      return next;
    });
  }, []);
  return <Ctx.Provider value={{ ids, isSaved: id => ids.has(id), toggle }}>{children}</Ctx.Provider>;
}
export const useSaved = () => useContext(Ctx);
