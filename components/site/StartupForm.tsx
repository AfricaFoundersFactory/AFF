"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { STARTUP_OFFERS, type OfferKey } from "@/lib/site/startups";
import { typo } from "@/lib/site/typography";
import { formatXof } from "@/lib/sprint/config";
import { CUSTOMER_RANGES, parseStartupRequest, type StartupField } from "@/lib/startups/request";

const HELP: Record<StartupField, string> = {
  name: "Écris ton prénom et ton nom.",
  email: "Vérifie ton e-mail : il doit ressembler à nom@exemple.com.",
  whatsapp: "Vérifie ce numéro, avec l'indicatif du pays, ou laisse le champ vide.",
  startup: "Dis en une phrase ce que fait ta startup.",
  customers: "Choisis une réponse.",
};
const FAILURE: Record<string, string> = {
  rate_limited: "Trop de demandes envoyées à la suite. Réessaie dans dix minutes.",
};
const DEFAULT_FAILURE = "Ta demande n'est pas partie. Réessaie, ou écris à contact@africafoundersfactory.com.";

/** The links "#demande-diagnostic" and "#demande-programme" of the page lead here and choose the offer. */
const offerInHash = (): OfferKey | null => {
  const key = window.location.hash.replace("#demande-", "");
  return Object.hasOwn(STARTUP_OFFERS, key) ? (key as OfferKey) : null;
};

export function StartupForm() {
  const [offer, setOffer] = useState<OfferKey>("diagnostic");
  const [errors, setErrors] = useState<StartupField[]>([]);
  const [failure, setFailure] = useState("");
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [acknowledged, setAcknowledged] = useState(true);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const read = () => {
      const chosen = offerInHash();
      if (chosen) setOffer(chosen);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    if (state === "sent") thanks.current?.focus();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const body = { ...Object.fromEntries(new FormData(event.currentTarget)), offer };
    const parsed = parseStartupRequest(body);
    const show = (fields: StartupField[]) => {
      setErrors(fields);
      form.current?.querySelector<HTMLElement>(`[name=${fields[0]}]`)?.focus();
    };
    setFailure("");
    if (!parsed.ok) return show(parsed.fields);
    setErrors([]);
    setState("sending");
    try {
      const response = await fetch("/api/startups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (result.ok) {
        setAcknowledged(Boolean(result.acknowledged));
        setState("sent");
        window.affMesure?.evenement("generate_lead", { offre: offer });
        return;
      }
      if (result.fields?.length) show(result.fields);
      else setFailure(FAILURE[result.error] ?? DEFAULT_FAILURE);
    } catch {
      setFailure(DEFAULT_FAILURE);
    }
    setState("ready");
  }

  if (state === "sent") {
    return (
      <div className="formulaire merci" role="status">
        <h3 ref={thanks} tabIndex={-1}>
          Ta demande est bien arrivée
        </h3>
        <p>Marouane la lit lui-même et te répond par e-mail. Tu ne paies rien avant d&apos;avoir reçu un devis.</p>
        {acknowledged ? <p>Un e-mail de confirmation vient de partir. Regarde aussi dans tes courriers indésirables.</p> : null}
      </div>
    );
  }

  const field = (name: StartupField) => ({
    "aria-invalid": errors.includes(name) || undefined,
    "aria-describedby": errors.includes(name) ? `aide-${name}` : undefined,
  });
  const help = (name: StartupField) =>
    errors.includes(name) ? (
      <p className="erreur" id={`aide-${name}`}>
        {typo(HELP[name])}
      </p>
    ) : null;

  return (
    <form ref={form} className="formulaire" onSubmit={submit} noValidate>
      <fieldset>
        <legend>Ce que tu demandes</legend>
        <div className="offres">
          {(Object.keys(STARTUP_OFFERS) as OfferKey[]).map((key) => (
            <label key={key}>
              <input type="radio" name="offer" value={key} checked={offer === key} onChange={() => setOffer(key)} />
              <span>
                <b>{STARTUP_OFFERS[key].name}</b>
                {typo(formatXof(STARTUP_OFFERS[key].priceXof))}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="deux">
        <div>
          <label htmlFor="d-name">Ton prénom et ton nom</label>
          <input id="d-name" name="name" autoComplete="name" maxLength={90} {...field("name")} />
          {help("name")}
        </div>
        <div>
          <label htmlFor="d-email">Ton e-mail</label>
          <input id="d-email" name="email" type="email" autoComplete="email" maxLength={254} {...field("email")} />
          {help("email")}
        </div>
      </div>
      <div>
        <label htmlFor="d-startup">{typo("Que fait ta startup, en une phrase ?")}</label>
        <input id="d-startup" name="startup" maxLength={300} {...field("startup")} />
        {help("startup")}
      </div>
      <fieldset aria-describedby={errors.includes("customers") ? "aide-customers" : undefined}>
        <legend>{typo("Aujourd'hui, tu as")}</legend>
        <div className="puces">
          {Object.entries(CUSTOMER_RANGES).map(([key, label]) => (
            <label key={key}>
              <input type="radio" name="customers" value={key} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {help("customers")}
      </fieldset>
      <div>
        <label htmlFor="d-whatsapp">Ton WhatsApp, si tu préfères qu&apos;on t&apos;y réponde (facultatif)</label>
        <input id="d-whatsapp" name="whatsapp" type="tel" autoComplete="tel" maxLength={24} {...field("whatsapp")} />
        {help("whatsapp")}
      </div>
      <p className="piege" aria-hidden="true">
        <label>
          Ne remplis pas ce champ
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="envoi">
        <button className="cta" type="submit" aria-disabled={state === "sending"}>
          {state === "sending" ? "Envoi en cours" : "Envoyer ma demande"}
        </button>
        <p>
          Tout reste confidentiel. Lis <Link prefetch={false} href="/fr/privacy">ce que nous faisons de tes données</Link>.
        </p>
      </div>
      <p className="erreur" role="alert">
        {typo(failure)}
      </p>
    </form>
  );
}
