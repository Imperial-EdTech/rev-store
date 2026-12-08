import { Headphones, MapPin, Wrench } from "lucide-react";
import Image from "next/image";
import { CONTACT, whatsappLink } from "@/lib/contact";

/**
 * 360 support (photo slots S09 and S10) and the Revlock MDM band. Server components: nothing here needs the
 * browser. To change the photos, replace public/design/support-technician.webp and support-care.webp.
 */
export function Support360() {
  return (
    <section aria-label="360 support" className="rv-s360">
      <div className="rv-s360-inner">
        <div className="rv-s360-text">
          <span className="rv-s360-eyebrow">
            360 support ·{" "}
            <span className="rv-loc">
              Ikeja, Lagos
              <span aria-hidden className="rv-locdot">
                <MapPin size={15} strokeWidth={2.4} />
              </span>
            </span>
          </span>
          <h2>In the heart of Ikeja, a call away.</h2>
          <p className="rv-s360-lede">Technical support and customer care under one roof, for every Rev you buy.</p>
          <ul className="rv-s360-points">
            <li>
              <span className="rv-s360-icon">
                <Wrench aria-hidden size={22} strokeWidth={2.2} />
              </span>
              <div>
                <strong>Technical support</strong>
                <span>Setup, repairs and upgrades by our own technicians.</span>
              </div>
            </li>
            <li>
              <span className="rv-s360-icon">
                <Headphones aria-hidden size={22} strokeWidth={2.2} />
              </span>
              <div>
                <strong>Customer care</strong>
                <span>A team on the phone and WhatsApp to answer and follow up.</span>
              </div>
            </li>
          </ul>
          <div className="rv-s360-btns">
            <a className="rv-btn" href={`tel:+${CONTACT.phoneE164}`}>
              Call our team
            </a>
            <a className="rv-btn rv-btn-outline" href={whatsappLink("Hi Revrica, I have a question about RevStore.")} rel="noopener noreferrer" target="_blank">
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
        <div className="rv-s360-photos">
          <figure className="rv-s360-photo rv-s360-a">
            <Image alt="A Revrica technician repairing a Rev laptop at the Ikeja workshop" fill sizes="(max-width: 900px) 60vw, 360px" src="/design/support-technician.webp" style={{ objectFit: "cover", objectPosition: "50% 35%" }} />
            <figcaption>
              <Wrench aria-hidden size={20} strokeWidth={2.2} />
              Technical support
            </figcaption>
          </figure>
          <figure className="rv-s360-photo rv-s360-b">
            <Image alt="The Revrica customer care team answering calls" fill sizes="(max-width: 900px) 55vw, 320px" src="/design/support-care.webp" style={{ objectFit: "cover", objectPosition: "32% 40%" }} />
            <figcaption>
              <Headphones aria-hidden size={20} strokeWidth={2.2} />
              Customer care
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

/** A map pin: a teardrop marker with a ring that pings outward, so it reads as a live location. */
function Pin({ colour, left, top }: { colour: "red" | "green" | "gold"; left: string; top: string }) {
  return (
    <span className={`rv-pin rv-pin-${colour}`} style={{ left, top }}>
      <i className="rv-pin-ping" />
      <svg height="26" viewBox="0 0 24 32" width="20">
        <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.6 12 32 12 32s12-11.4 12-20.3C24 5.2 18.6 0 12 0Z" fill="currentColor" />
        <circle cx="12" cy="11.5" fill="#fff" r="4.4" />
      </svg>
    </span>
  );
}

const DEVICES = [
  { name: "Rev Orion · Classroom 3", note: "Battery 82%", dot: "ok", action: "Locate", strong: false },
  { name: "Rev Aelia · Admin office", note: "Battery 64%", dot: "ok", action: "Lock", strong: true },
  { name: "Rev Orion · Staff room", note: "Last seen today", dot: "warn", action: "Locate", strong: false },
] as const;

/** The device names and places in the dashboard are an illustration, not live data. */
export function Revlock() {
  return (
    <section aria-label="Revlock MDM and support" className="rv-revlock" id="revlock">
      <div className="rv-revlock-inner">
        <div className="rv-revlock-text">
          <span className="rv-revlock-eyebrow">Revlock MDM · Local support</span>
          <h2>Know where your Rev is.</h2>
          <p>Track, lock and manage your devices. Our team in Ikeja is a call or a WhatsApp away.</p>
          <div className="rv-revlock-tags">
            <span>Track</span>
            <span>Lock</span>
            <span>Support</span>
          </div>
          <div className="rv-revlock-btns">
            <a className="rv-btn rv-btn-white" href={whatsappLink("Hi Revrica, I would like to know how Revlock works.")} rel="noopener noreferrer" target="_blank">
              See how Revlock works
            </a>
            <a className="rv-btn rv-revlock-outline" href={whatsappLink("Hi Revrica, I have a question about RevStore.")} rel="noopener noreferrer" target="_blank">
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
        <div aria-hidden className="rv-revlock-visual">
          <div className="rv-rl">
            <div className="rv-rl-bar">
              <i />
              <i />
              <i />
              <strong>Revlock</strong>
              <span>3 online</span>
            </div>
            <div className="rv-rl-map">
              <svg height="190" preserveAspectRatio="none" viewBox="0 0 600 190" width="100%">
                <path d="M0 120C120 90 200 150 320 100S500 60 600 90" fill="none" stroke="#2F2F35" strokeWidth="10" />
                <path d="M180 0C200 60 240 110 260 190" fill="none" stroke="#2F2F35" strokeWidth="7" />
              </svg>
              <Pin colour="red" left="24%" top="46%" />
              <Pin colour="green" left="55%" top="58%" />
              <Pin colour="gold" left="78%" top="30%" />
              <span className="rv-pin-label" style={{ left: "24%", top: "46%" }}>
                <MapPin aria-hidden size={13} strokeWidth={2.6} />
                Rev Orion · Ikeja
              </span>
            </div>
            <div className="rv-rl-rows">
              {DEVICES.map((d) => (
                <div className="rv-rl-row" key={d.name}>
                  <i className={d.dot === "ok" ? "rv-dot-ok" : "rv-dot-warn"} />
                  <strong>{d.name}</strong>
                  <span>{d.note}</span>
                  <em className={d.strong ? "rv-rl-lock" : undefined}>{d.action}</em>
                </div>
              ))}
            </div>
          </div>
          <div className="rv-bubble">
            Our laptop will not charge. Can someone look today?
            <span>Support team · WhatsApp</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Compact dashboard for the Revlock hero slide. */
export function RevlockMini() {
  return (
    <div aria-hidden className="rv-rl rv-rl-mini">
      <div className="rv-rl-bar">
        <strong>Revlock</strong>
        <span>3 online</span>
      </div>
      <div className="rv-rl-map" style={{ height: 150 }}>
        <Pin colour="red" left="28%" top="48%" />
        <Pin colour="green" left="62%" top="30%" />
        <span className="rv-pin-label" style={{ left: "28%", top: "48%" }}>
          <MapPin aria-hidden size={13} strokeWidth={2.6} />
          Rev Orion · Ikeja
        </span>
      </div>
      <div className="rv-rl-rows">
        <div className="rv-rl-row">
          <i className="rv-dot-ok" />
          <strong>Rev Orion · Classroom 3</strong>
          <em>Locate</em>
        </div>
        <div className="rv-rl-row">
          <i className="rv-dot-ok" />
          <strong>Rev Aelia · Admin office</strong>
          <em className="rv-rl-lock">Lock</em>
        </div>
      </div>
    </div>
  );
}
