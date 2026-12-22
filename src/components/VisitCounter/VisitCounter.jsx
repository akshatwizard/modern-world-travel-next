"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { visitPath } from "@/lib/visit-path";

/**
 * Counts a page visit only when it looks like a person: the page was on
 * screen for 5 seconds, and the visitor scrolled, tapped, typed or moved the
 * pointer. Crawlers load pages but do neither. Sets no cookie.
 *
 * Staff can switch a device off with /?count-me=off (and on again with =on).
 */
const NEEDED_MS = 5000;
const SIGNALS = ["pointermove", "pointerdown", "touchstart", "keydown", "wheel", "scroll"];
const STAFF_KEY = "mwt-not-counted";

const isStaff = () => {
  try { return localStorage.getItem(STAFF_KEY) === "1"; } catch { return false; }
};

let acted = false; // once per visit to the site, whichever page it was on

export default function VisitCounter() {
  const pathname = usePathname();
  const [note, setNote] = useState("");

  useEffect(() => {
    const choice = new URLSearchParams(window.location.search).get("count-me");
    if (choice !== "off" && choice !== "on") return;
    try {
      if (choice === "off") localStorage.setItem(STAFF_KEY, "1");
      else localStorage.removeItem(STAFF_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNote(choice === "off" ? "Visits from this device are no longer counted." : "Visits from this device are counted again.");
    } catch {
      setNote("This browser does not allow the setting to be saved.");
    }
  }, []);

  useEffect(() => {
    const path = visitPath(pathname);
    if (!path || navigator.webdriver || isStaff()) return;

    let seen = 0;
    let since = null;
    let timer = null;
    let done = false;

    const pause = () => {
      if (since !== null) seen += Date.now() - since;
      since = null;
      clearTimeout(timer);
    };
    const check = () => {
      if (done || !acted || isStaff()) return;
      if (seen + (since === null ? 0 : Date.now() - since) < NEEDED_MS - 50) return;
      // "Page not found" pages carry a noindex tag.
      if (document.querySelector('meta[name="robots"][content*="noindex"]')) return;
      done = true;
      stop();
      navigator.sendBeacon?.("/api/visit", new Blob([JSON.stringify({ path })], { type: "application/json" }));
    };
    const resume = () => {
      if (done || since !== null || document.visibilityState !== "visible") return;
      since = Date.now();
      timer = setTimeout(check, Math.max(0, NEEDED_MS - seen));
    };
    const visibility = () => (document.visibilityState === "visible" ? resume() : pause());
    const signal = (event) => {
      if (!event.isTrusted) return;
      acted = true;
      check();
    };
    const stop = () => {
      pause();
      document.removeEventListener("visibilitychange", visibility);
      SIGNALS.forEach((name) => window.removeEventListener(name, signal));
    };

    document.addEventListener("visibilitychange", visibility);
    SIGNALS.forEach((name) => window.addEventListener(name, signal, { passive: true }));
    resume();
    return stop;
  }, [pathname]);

  if (!note) return null;
  return (
    <p role="status" style={{ position: "fixed", left: 16, bottom: 84, zIndex: 60, margin: 0, padding: "12px 16px", borderRadius: 8, background: "#004d91", color: "#fff", fontSize: 15 }}>
      {note}
    </p>
  );
}
