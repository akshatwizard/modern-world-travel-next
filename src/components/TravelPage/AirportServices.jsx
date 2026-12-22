"use client";
import { useState } from "react";
import EnquiryVaranasiAirportModal from "@/components/EnquiryVaranasiAirportModal/EnquiryVaranasiAirportModal";
import s from "./TravelPage.module.css";

/** Airport cab services listed for a city, with their own enquiry pop-up. */
export default function AirportServices({ services }) {
  const [city, setCity] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={s.split}>
        {services.map((service) => (
          <div key={service.nid}>
            <h3 className={s.subheading}>{service.title}</h3>
            {service.pills?.length > 0 && <p className={s.note}>{service.pills.map((pill) => pill.title).join(", ")}</p>}
            {service.highlights?.length > 0 && <ul className={s.list}>{service.highlights.map((item, i) => <li key={i}>{item.title}</li>)}</ul>}
            <div><button type="button" className={s.buttonLine} onClick={() => { setCity(service.title); setOpen(true); }}>Ask for an airport quote</button></div>
          </div>
        ))}
      </div>
      <EnquiryVaranasiAirportModal isOpen={open} onClose={() => setOpen(false)} defaultCity={city} />
    </>
  );
}
