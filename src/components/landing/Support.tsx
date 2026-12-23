import { Headphones, Phone, Wrench } from "lucide-react";
import Image from "next/image";
import { CONTACT, whatsappLink } from "@/lib/contact";

const TEL = `tel:+${CONTACT.phoneE164}`;

/** 360 support. To change the photos, replace public/design/support-technician.webp and support-care.webp. */
export function Support() {
  return (
    <section aria-label="360 support" className="rv-wrap ld-sup-sup">
      <div className="ld-sup-head">
        <h2>In the heart of Ikeja, a call away.</h2>
        <div>
          <p>360 support: technical support and customer care under one roof, for every Rev you buy.</p>
          <a className="ld-sup-tel" href={TEL}>
            <span>
              <Phone aria-hidden size={26} strokeWidth={2.2} />
            </span>
            {CONTACT.phone}
          </a>
        </div>
      </div>
      <div className="ld-sup-row">
        <article className="ld-sup-card ld-sup-tech">
          <div className="ld-sup-shot">
            <Image
              alt="A Revrica technician repairing a Rev laptop at the Ikeja workshop"
              height={1402}
              src="/design/support-technician.webp"
              width={1122}
            />
          </div>
          <div className="ld-sup-txt">
            <span className="ld-sup-ic">
              <Wrench aria-hidden strokeWidth={2.2} />
            </span>
            <h3>Technical support</h3>
            <p>Setup, repairs and upgrades by our own technicians, with 2 years warranty on Rev laptops.</p>
            <a
              className="rv-btn rv-btn-white"
              href={whatsappLink("Hi Revrica, I have a question about RevStore.")}
              rel="noopener noreferrer"
              target="_blank"
            >
              Talk to us on WhatsApp
            </a>
          </div>
        </article>
        <article className="ld-sup-card ld-sup-care">
          <div className="ld-sup-shot">
            <Image alt="The Revrica customer care team answering calls" height={1122} src="/design/support-care.webp" width={1402} />
          </div>
          <div className="ld-sup-txt">
            <span className="ld-sup-ic">
              <Headphones aria-hidden strokeWidth={2.2} />
            </span>
            <h3>Customer care</h3>
            <p>A team on the phone and WhatsApp, before and after you buy.</p>
            <a className="rv-btn rv-btn-white" href={TEL}>
              Call our team
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
