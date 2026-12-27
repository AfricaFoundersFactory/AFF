/* eslint-disable @next/next/no-img-element -- small, already optimised files shared with the static home page */
import { FIGURES, PARTNERS } from "@/lib/site/marouane";
import { typo } from "@/lib/site/typography";
import { Rich } from "./Rich";

/** Four figures, then the organisations he worked with. Same block as the coach section of the home page. */
export function Achievements() {
  return (
    <div className="exploits">
      <ul className="nombres">
        {FIGURES.map((figure) => (
          <li key={figure.value}>
            <b>{typo(figure.value)}</b>
            <Rich text={figure.text} />
          </li>
        ))}
      </ul>
      <ul className="avec">
        {PARTNERS.map((partner) => (
          <li key={partner.title} className={partner.wide ? "double" : undefined}>
            <span className={partner.badges ? "logos iso" : "logos"}>
              {partner.logos?.map((logo) => {
                const image = (
                  <img
                    key={logo.file}
                    className={`l-${logo.name}`}
                    src={`/sprint/img/${logo.file}`}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    loading="lazy"
                  />
                );
                return logo.tile ? <span key={logo.file}>{image}</span> : image;
              })}
              {partner.badges?.map((badge) => (
                <i key={badge}>
                  ISO/IEC<strong>{badge}</strong>
                </i>
              ))}
            </span>
            <b>{typo(partner.title)}</b>
            <p>
              <Rich text={partner.text} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
