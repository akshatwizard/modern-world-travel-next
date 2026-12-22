"use client";
import Link from "next/link";
import { useState } from "react";

/**
 * A link that fetches its page when the visitor points at it, not as soon as
 * it is on screen. For menus, which hold dozens of links on every page.
 */
export default function HoverLink(props) {
  const [ready, setReady] = useState(false);
  const wake = () => setReady(true);
  return <Link {...props} prefetch={ready ? null : false} onMouseEnter={wake} onTouchStart={wake} onFocus={wake} />;
}
