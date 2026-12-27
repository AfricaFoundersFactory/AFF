"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useStartup } from "@/components/dashboard/StartupContext";
import { SectionTabs } from "@/components/dashboard/twin/shared";
import { SuccessPanel } from "@/components/forms/SuccessPanel";
import { Button, ButtonLink } from "@/components/ui/Button";
import { QuestionField } from "./QuestionField";
import { READINESS_QUESTIONS } from "@/lib/readiness/questions";
import { saveAssessmentAnswersAction, completeAssessmentAction } from "@/lib/actions/readiness";
import { DIMENSION_KEYS } from "@/types/readiness-engine";
import type { AssessmentAnswerValue, DimensionKey, ReadinessAssessment } from "@/types/readiness-engine";
import type { StartupDigitalTwin } from "@/types/digital-twin";

export type AssessmentEntry = { twin: StartupDigitalTwin; draft: ReadinessAssessment };

export function AssessmentFlow({ dataByStartupId }: { dataByStartupId: Record<string, AssessmentEntry> }) {
  const { activeStartup } = useStartup();
  const entry = dataByStartupId[activeStartup.id];

  const t = useTranslations("dashboard.readiness");
  const tDim = useTranslations("dashboard.readiness.dimensions");
  const tc = useTranslations("common");
  const router = useRouter();

  const [answers, setAnswers] = useState<Record<string, AssessmentAnswerValue>>(() =>
    Object.fromEntries((entry?.draft.answers ?? []).map((a) => [a.questionId, a.value])),
  );
  const [dimension, setDimension] = useState<DimensionKey>("problem_market");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  // Autosave — R02 doctrine: guided steps must never require a manual
  // "Save" click to not lose an answer. Debounced so rapid answers don't
  // fire a request each keystroke; skips the very first render.
  const [autosaveStatus, setAutosaveStatus] = useState<"idle" | "pending" | "saved">("idle");
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!activeStartup) return;
    const pendingTimer = setTimeout(() => setAutosaveStatus("pending"), 0);
    const saveTimer = setTimeout(() => {
      void saveAssessmentAnswersAction(activeStartup.id, answers).then(() => setAutosaveStatus("saved"));
    }, 400);
    return () => {
      clearTimeout(pendingTimer);
      clearTimeout(saveTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  const applicableQuestions = useMemo(() => {
    if (!entry) return [];
    return READINESS_QUESTIONS.filter(
      (q) => !q.applicableIf || q.applicableIf({ twin: entry.twin, answers, stage: entry.twin.identity.stage }),
    );
  }, [entry, answers]);

  if (!entry) return null;

  const answeredCount = applicableQuestions.filter((q) => answers[q.id] !== undefined).length;
  const progressPct = applicableQuestions.length === 0 ? 100 : Math.round((answeredCount / applicableQuestions.length) * 100);

  const questionsInDimension = applicableQuestions.filter((q) => q.dimension === dimension);

  const setAnswer = (questionId: string, value: AssessmentAnswerValue) => {
    setAnswers((cur) => ({ ...cur, [questionId]: value }));
  };

  const persist = async () => {
    await saveAssessmentAnswersAction(activeStartup.id, answers);
  };

  const saveAndExit = async () => {
    setSaving(true);
    await persist();
    setSaving(false);
    router.push("/dashboard/readiness");
  };

  const complete = async () => {
    setSaving(true);
    await persist();
    const result = await completeAssessmentAction(activeStartup.id);
    setSaving(false);
    if (result.ok) {
      setDone(true);
      router.refresh();
    }
  };

  if (done) {
    return (
      <SuccessPanel
        title={t("assessmentSuccessTitle")}
        body={t("assessmentSuccessBody")}
        ctaLabel={t("backToReadiness")}
        ctaHref="/dashboard/readiness"
      />
    );
  }

  const tabs = DIMENSION_KEYS.map((key) => ({ key, label: tDim(`${key}.label`) }));
  const dimensionIndex = DIMENSION_KEYS.indexOf(dimension);
  const isLastDimension = dimensionIndex === DIMENSION_KEYS.length - 1;
  // Each dimension tab is one small, coherent question group (R02 "Étapes"
  // doctrine) — a rough, visible time estimate, never exact.
  const estimatedMinutes = Math.min(5, Math.max(2, questionsInDimension.length));
  const autosaveLabel =
    autosaveStatus === "pending" ? t("autosavePending") : autosaveStatus === "saved" ? t("autosaveSaved") : t("autosaveIdle");

  return (
    <div className="mx-auto flex max-w-[800px] flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-aff-text sm:text-[28px]">{t("assessmentTitle")}</h1>
          <p className="mt-1.5 text-[15.5px] text-aff-muted">{t("assessmentIntro")}</p>
        </div>
        <ButtonLink href="/mentor" variant="secondary" className="shrink-0 px-3.5 py-2 text-[14px]">
          {tc("mentorHelpCta")}
        </ButtonLink>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[14px]">
          <span className="font-semibold text-aff-muted">{t("assessmentProgress", { pct: progressPct })}</span>
          <div className="flex items-center gap-2.5">
            <span className="rounded-[var(--radius-aff-pill)] bg-aff-accent-soft px-3 py-1 text-[13.5px] font-semibold text-aff-accent-ink">
              {t("estimatedMinutes", { minutes: estimatedMinutes })}
            </span>
            <span className="text-[13.5px] font-semibold text-aff-muted">{autosaveLabel}</span>
          </div>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-aff-line/50">
          <div className="h-full rounded-full bg-aff-cyan transition-[width]" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <SectionTabs tabs={tabs} active={dimension} onChange={(key) => setDimension(key as DimensionKey)} />

      <div className="flex flex-col gap-6 rounded-2xl border border-aff-line bg-aff-bg2 p-6">
        {questionsInDimension.length > 0 ? (
          questionsInDimension.map((question) => (
            <QuestionField
              key={question.id}
              question={question}
              value={answers[question.id]}
              onChange={(value) => setAnswer(question.id, value)}
            />
          ))
        ) : (
          <p className="text-[14.5px] text-aff-muted">{t("assessmentIntro")}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={saveAndExit} className="text-[14.5px] font-semibold text-aff-muted hover:text-aff-text">
          {t("saveAndExit")}
        </button>
        <div className="flex gap-3">
          {dimensionIndex > 0 ? (
            <Button type="button" variant="secondary" onClick={() => setDimension(DIMENSION_KEYS[dimensionIndex - 1])}>
              {tc("back")}
            </Button>
          ) : null}
          {!isLastDimension ? (
            <Button type="button" onClick={() => setDimension(DIMENSION_KEYS[dimensionIndex + 1])}>
              {tc("continue")}
            </Button>
          ) : (
            <Button type="button" onClick={complete} disabled={saving}>
              {saving ? "…" : t("completeAssessment")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
