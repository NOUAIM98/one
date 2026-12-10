"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createSession, type DailySession } from "@/lib/types";
import { isValidSession, STORAGE_KEY } from "@/lib/storage";
import { normalizeTimer } from "@/lib/timer";
import { applySessionUpdate } from "@/lib/session";

export function useDailySession() {
  const [session, setSession] = useState<DailySession | null>(null);
  const [ready, setReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const sessionRef = useRef<DailySession | null>(null);
  const savedRaw = useRef<string | null | undefined>(undefined);
  const recoveryRef = useRef(false);

  const persist = useCallback((next: DailySession) => {
    setIsSaving(true);
    const write = () => {
      try {
        if (recoveryRef.current || sessionRef.current !== next) return;
        const currentRaw = localStorage.getItem(STORAGE_KEY);
        if (savedRaw.current !== currentRaw) {
          setConflict(true);
          setStorageError("Another tab changed the saved session. Download your work or load the saved version before continuing.");
          return;
        }
        const raw = JSON.stringify(next);
        localStorage.setItem(STORAGE_KEY, raw);
        savedRaw.current = raw;
        setConflict(false);
        if (sessionRef.current === next) setStorageError(null);
      } catch {
        setStorageError("Saving failed. Your work is still available in this tab. Retry saving before leaving or refreshing.");
      } finally {
        if (sessionRef.current === next) setIsSaving(false);
      }
    };
    // Web Locks serialize read/compare/write across tabs on HTTPS and localhost.
    // Older browsers still get the synchronous compare-before-write safeguard.
    if (navigator.locks) {
      void navigator.locks.request(STORAGE_KEY, write).catch(() => {
        setIsSaving(false);
        setStorageError("Saving could not acquire browser storage access. Your work is still here; retry saving.");
      });
    } else write();
  }, []);

  const restore = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      savedRaw.current = raw;
      const parsed: unknown = raw === null ? null : JSON.parse(raw);
      if (raw !== null && !isValidSession(parsed)) throw new Error("Invalid session");
      const stored = parsed as DailySession | null;
      const next = stored ? { ...stored, timer: normalizeTimer(stored.timer, Date.now()) } : null;
      sessionRef.current = next;
      setSession(next);
      setIsSaving(false);
      setStorageError(null);
      setConflict(false);
      recoveryRef.current = false;
      setRecovery(false);
      if (stored && next.timer !== stored.timer) persist(next);
    } catch {
      recoveryRef.current = true;
      setRecovery(true);
      setStorageError("Your saved session could not be restored. It has not been deleted. Retry reading, or download the saved data before replacing it. Storage may also be blocked by your browser.");
    }
    setReady(true);
  }, [persist]);

  useEffect(() => {
    // Defer browser initialization until after the hydration render.
    const task = window.setTimeout(restore, 0);
    const changed = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setConflict(true);
        setStorageError("Another tab changed the saved session. Your work remains here. Load the saved version to continue, or download this tab's work first.");
      }
    };
    window.addEventListener("storage", changed);
    return () => { window.clearTimeout(task); window.removeEventListener("storage", changed); };
  }, [restore]);


  function commitSession(next: DailySession) {
    sessionRef.current = next;
    setSession(next);
    persist(next);
  }

  function updateSession(updates: Partial<DailySession>) {
    const previous = sessionRef.current;
    if (!previous) return;
    commitSession(applySessionUpdate(previous, updates, Date.now()));
  }

  function startSession() {
    if (recoveryRef.current) {
      if (!window.confirm("Replace the unreadable saved session? Download the saved data first if you want to keep it.")) return;
      try { savedRaw.current = localStorage.getItem(STORAGE_KEY); } catch { /* Continue in memory. */ }
      recoveryRef.current = false;
      setRecovery(false);
    }
    commitSession(createSession());
  }

  function downloadBackup() {
    try {
      const raw = sessionRef.current ? JSON.stringify(sessionRef.current, null, 2) : localStorage.getItem(STORAGE_KEY);
      if (raw === null) return;
      const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "one-session-backup.json";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setStorageError("The browser blocked access to the saved data. Check your browser storage settings, then retry reading."); }
  }

  return {
    session, ready, isSaving, storageError, conflict, recovery, updateSession, startSession, downloadBackup,
    retrySave: () => { if (sessionRef.current) persist(sessionRef.current); },
    reloadSaved: () => {
      if (!sessionRef.current || window.confirm("Load the saved version? Unsaved work in this tab will be replaced. Download a backup first to keep it.")) restore();
    },
  };
}
