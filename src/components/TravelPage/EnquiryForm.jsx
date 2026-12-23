"use client";
import { useEffect, useId, useRef, useState } from "react";
import { isEmail, isPhone, PHONE_HINT } from "@/lib/contact-fields";
import s from "./TravelPage.module.css";
import { trackEnquiry } from "@/lib/analytics";

const EMPTY = { name: "", phone: "", email: "", month: "", travellers: "2", website: "" };

export default function EnquiryForm({ heading = "Get a quote", about }) {
  const id = useId();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [failure, setFailure] = useState("");
  const [months, setMonths] = useState([]);
  const box = useRef(null);
  const thanks = useRef(null);

  // Worked out in the browser: the page itself may have been cached last month.
  useEffect(() => {
    const now = new Date();
    setMonths(Array.from({ length: 12 }, (_, i) =>
      new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })));
  }, []);
  useEffect(() => {
    if (status !== "sent") return;
    thanks.current?.focus({ preventScroll: true });
    document.getElementById("enquire")?.scrollIntoView({ block: "start" });
  }, [status]);

  const set = (key) => (event) => {
    setForm((old) => ({ ...old, [key]: event.target.value }));
    setErrors((old) => ({ ...old, [key]: "" }));
  };

  async function submit(event) {
    event.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = "Enter your name";
    if (!isPhone(form.phone)) found.phone = PHONE_HINT;
    if (form.email.trim() && !isEmail(form.email)) found.email = "Check the email address";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      box.current?.elements[first]?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, about, pageUrl: window.location.href.split("#")[0] }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error);
      trackEnquiry("Page form", about);
      setStatus("sent");
    } catch (error) {
      setFailure(error.message || "Your enquiry could not be sent. Please try again, or call us.");
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <div className={s.form}>
        <h2 className={s.formTitle} tabIndex={-1} ref={thanks}>Thank you, we have your enquiry</h2>
        <p className={s.thanks}>
          A travel advisor will call you on {form.phone.trim()} about {about}.
          {form.email.trim() && " We have also sent a confirmation to your email."}
        </p>
        <p>Need to talk sooner? <a href="tel:+919839901531">+91 98399 01531</a></p>
      </div>
    );
  }

  const field = (key, label, props) => (
    <div className={s.field}>
      <label htmlFor={`${id}-${key}`}>{label}</label>
      <input
        id={`${id}-${key}`} name={key} value={form[key]} onChange={set(key)}
        aria-invalid={errors[key] ? "true" : undefined} aria-describedby={errors[key] ? `${id}-${key}-error` : undefined}
        {...props}
      />
      {errors[key] && <p id={`${id}-${key}-error`} className={s.error}>{errors[key]}</p>}
    </div>
  );

  return (
    <form ref={box} className={s.form} onSubmit={submit} noValidate>
      <div>
        <h2 className={s.formTitle}>{heading}</h2>
        <p>Tell us your dates and we&apos;ll call you back with a plan and price.</p>
      </div>
      {field("name", "Your name", { type: "text", autoComplete: "name", maxLength: 100, required: true })}
      {field("phone", "Phone or WhatsApp", { type: "tel", autoComplete: "tel", maxLength: 24, required: true, placeholder: "+91" })}
      {field("email", "Email (optional)", { type: "email", autoComplete: "email", maxLength: 150 })}
      <div className={s.pair}>
        <div className={s.field}>
          <label htmlFor={`${id}-month`}>Travel month</label>
          <select id={`${id}-month`} name="month" value={form.month} onChange={set("month")}>
            <option value="">Not sure yet</option>
            {months.map((month) => <option key={month}>{month}</option>)}
          </select>
        </div>
        <div className={s.field}>
          <label htmlFor={`${id}-travellers`}>Travellers</label>
          <select id={`${id}-travellers`} name="travellers" value={form.travellers} onChange={set("travellers")}>
            {["1", "2", "3 to 5", "6 to 10", "More than 10"].map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <div className={s.trap} aria-hidden="true">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} /></label>
      </div>
      <button type="submit" className={s.button} disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</button>
      <div aria-live="polite">{status === "failed" && <p className={s.error}>{failure}</p>}</div>
      <p>Prefer to talk? <a href="tel:+919839901531">+91 98399 01531</a></p>
    </form>
  );
}
