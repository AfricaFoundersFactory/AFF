"use client";

import { useSyncExternalStore } from "react";
import { MEASURE_EVENT } from "@/lib/site/measure";

type Measure = {
  etat: () => "oui" | "non" | "attente";
  choisir: (choice: "oui" | "non") => void;
  evenement: (name: string, details?: Record<string, string | number>) => void;
};
declare global {
  interface Window {
    affMesure?: Measure;
  }
}

const STATES = {
  oui: "Tu as accepté la mesure des visites.",
  non: "Tu as refusé la mesure des visites. Rien n'est envoyé à Google.",
  attente: "Tu n'as pas encore choisi. Rien n'est envoyé à Google.",
  arret: "La mesure des visites est arrêtée en ce moment. Rien n'est envoyé à Google.",
};

const subscribe = (notify: () => void) => {
  window.addEventListener(MEASURE_EVENT, notify);
  return () => window.removeEventListener(MEASURE_EVENT, notify);
};

/** Lets the visitor read and change the choice made in the banner. */
export function MeasureChoice() {
  const state = useSyncExternalStore(
    subscribe,
    () => window.affMesure?.etat() ?? "arret",
    () => "arret" as const,
  );
  return (
    <section className="choix-mesure" aria-labelledby="ton-choix">
      <h2 id="ton-choix">Ton choix</h2>
      <p role="status">{STATES[state]}</p>
      {state === "arret" ? null : (
        <div>
          <button type="button" aria-pressed={state === "non"} onClick={() => window.affMesure?.choisir("non")}>
            Refuser
          </button>
          <button type="button" aria-pressed={state === "oui"} onClick={() => window.affMesure?.choisir("oui")}>
            Accepter
          </button>
        </div>
      )}
    </section>
  );
}
