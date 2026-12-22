"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import s from "./TravelPage.module.css";

/** Blog cards with topic buttons. Every card is in the page's HTML; the buttons only hide some. */
export default function GuideGrid({ guides, topics }) {
  const [topic, setTopic] = useState("");
  const shown = topic ? guides.filter((guide) => guide.topic === topic) : guides;
  return (
    <>
      {topics.length > 1 && (
        <div className={s.chips} role="group" aria-label="Choose a topic">
          {["", ...topics].map((name) => (
            <button key={name || "all"} type="button" aria-pressed={topic === name} onClick={() => setTopic(name)}>{name || "All guides"}</button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{topic ? `${shown.length} guides about ${topic}` : ""}</p>
      <div className={s.guides} data-lead={topic ? undefined : ""}>
        {shown.map((guide, i) => (
          <article key={guide.href} className={s.card}>
            <Link href={guide.href} tabIndex={-1} aria-hidden="true">
              <span className={s.photo}>
                {guide.image && <Image src={guide.image} alt="" fill priority={i === 0} sizes={i === 0 && !topic ? "(min-width: 992px) 640px, 92vw" : "(min-width: 992px) 410px, (min-width: 640px) 45vw, 92vw"} />}
              </span>
            </Link>
            <div className={s.guideText}>
              <h2 className={`${s.subheading} ${s.cardTitle}`}><Link href={guide.href}>{guide.title}</Link></h2>
              {guide.text && <p>{guide.text}</p>}
              <p className={s.note}>{[guide.note, guide.topic].filter(Boolean).join(" · ")}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
