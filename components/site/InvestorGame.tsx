"use client";

import { useRef, useState, type ReactNode } from "react";
import { INVESTOR_QUESTIONS as QUESTIONS } from "@/lib/site/startups";
import { typo } from "@/lib/site/typography";

/** Six questions an investor asks. Nothing is sent or stored. `children`: the drawing of the two investors. */
export function InvestorGame({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<boolean[]>([]);
  const first = useRef<HTMLButtonElement>(null);
  const done = answers.length === QUESTIONS.length;
  const known = answers.filter(Boolean).length;
  const missing = QUESTIONS.filter((_, i) => answers[i] === false).map((question) => question.prepare);
  const verdict =
    known >= 5
      ? "Très bien. On regarde tes chiffres ?"
      : known >= 3
        ? "Intéressant. Il me manque des preuves."
        : "Reviens me voir quand ce sera prêt.";

  const answer = (yes: boolean) => {
    setAnswers([...answers, yes]);
    first.current?.focus({ preventScroll: true });
  };

  return (
    <div className="jeu" role="group" aria-label="Six questions d'investisseur">
      <p className={answers.length % 2 ? "dit droite" : "dit"} aria-live="polite">
        {typo(done ? verdict : QUESTIONS[answers.length].q)}
      </p>
      {children}
      <div className="reponse">
        <p className="trous" aria-label={`Question ${Math.min(answers.length + 1, QUESTIONS.length)} sur ${QUESTIONS.length}`} role="img">
          {QUESTIONS.map((question, i) => (
            <i key={question.q} className={answers[i] === true ? "ok" : answers[i] === false ? "ko" : i === answers.length ? "ici" : undefined} />
          ))}
        </p>
        {done ? (
          <>
            <p>
              <strong>{typo(`${known} ${known > 1 ? "réponses" : "réponse"} sur ${QUESTIONS.length}.`)}</strong>{" "}
              {typo(missing.length ? `À préparer : ${missing.slice(0, 3).join(", ")}.` : "Ton dossier a l'air solide. Le diagnostic le vérifie.")}
            </p>
            <div className="choix">
              <a className="cta" href="#demande-diagnostic">
                Demander mon diagnostic
              </a>
              <button ref={first} className="lien" type="button" onClick={() => setAnswers([])}>
                Recommencer
              </button>
            </div>
          </>
        ) : (
          <div className="choix">
            <button ref={first} className="cta" type="button" onClick={() => answer(true)}>
              Je sais répondre
            </button>
            <button className="cta blanc" type="button" onClick={() => answer(false)}>
              Pas encore
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
