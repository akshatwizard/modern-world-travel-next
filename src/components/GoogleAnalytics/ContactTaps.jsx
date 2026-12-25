"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

const EVENTS = [
  [/^tel:/i, "phone_tap"],
  [/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i, "whatsapp_tap"],
  [/^mailto:/i, "email_tap"],
  [/^https:\/\/www\.(instagram|facebook|youtube|threads)\.com\//i, "social_tap"],
];

/** Records taps on our phone numbers, WhatsApp, email and social media links, on every page. */
export default function ContactTaps() {
  useEffect(() => {
    const onClick = (event) => {
      const href = event.target.closest?.("a[href]")?.getAttribute("href") || "";
      const found = EVENTS.find(([pattern]) => pattern.test(href));
      // Only the number or address that was tapped, without any message text.
      if (found) track(found[1], { contact: href.replace(/^(tel|mailto):/i, "").replace(/^.*phone=(\d+).*$/, "$1").split("?")[0] });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
