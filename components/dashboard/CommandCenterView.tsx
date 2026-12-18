"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useStartup } from "./StartupContext";
import { DashboardSection } from "./DashboardSection";
import { ReadinessDimensionBar } from "./ReadinessDimensionBar";
import { MetricCard } from "./MetricCard";
import { ProgressCard } from "./ProgressCard";
import { ActivityItem } from "./ActivityItem";
import { OpportunityCard } from "./OpportunityCard";
import { EmptyState } from "./EmptyState";
import { ProfileCompletionBar, MissingInfoList } from "./twin/shared";
import { ChevronDownIcon } from "./icons";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MomentumPill } from "@/components/ui/StatusPill";
import { Stat } from "@/components/ui/Stat";
import { ProgressMeter } from "@/components/ui/ProgressMeter";
import { cn } from "@/lib/utils";
import type { CommandCenterData } from "@/lib/services/dashboard-data";
import type { TaskStatus } from "@/types/roadmap";
import type { SessionUser } from "@/lib/auth/session";

function greetingKey(hour: number): "morning" | "afternoon" | "evening" {
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function CommandCenterView({
  user,
  dataByStartupId,
}: {
  user: SessionUser;
  dataByStartupId: Record<string, CommandCenterData>;
}) {
  const { activeStartup } = useStartup();
  const data = dataByStartupId[activeStartup.id];

  const t = useTranslations("dashboard");
  const tStage = useTranslations("dashboard.stage");
  const tDim = useTranslations("dashboard.readiness.dimensions");
  const tFields = useTranslations("dashboard.digitalTwin.fields");
  const tPitch = useTranslations("dashboard.pitch");
  const tFinancials = useTranslations("dashboard.financials");
  const tExperts = useTranslations("dashboard.experts");
  const tInvestors = useTranslations("dashboard.investors");
  const tMomentum = useTranslations("dashboard.momentum");
  const tLab = useTranslations("dashboard.lab");
  const tNextStep = useTranslations("dashboard.nextStep");
  const tMentor = useTranslations("dashboard.mentorDiscreet");
  const tAdvanced = useTranslations("dashboard.advancedTools");
  const tJourney = useTranslations("dashboard.journey");
  const tRecentProgress = useTranslations("dashboard.recentProgress");
  const tRoot = useTranslations();
  const format = useFormatter();

  const [advancedOpen, setAdvancedOpen] = useState(false);

  if (!data) {
    return <EmptyState title={t("recentActivity.emptyTitle")} body={t("recentActivity.emptyBody")} />;
  }

  const {
    startup,
    momentum,
    lab,
    readiness,
    profileCompletion,
    nextBestAction,
    weekTasks,
    roadmap,
    opportunity,
    recentActivity,
    upcomingEvents,
    pitch,
    financials,
    expertSupport,
    fundraisingPipeline,
  } = data;

  const formatDate = (iso: string) =>
    format.dateTime(new Date(iso), { weekday: "short", month: "short", day: "numeric" });

  const statusLabel = (status: TaskStatus) => t(`thisWeek.status.${status}`);

  const momentumLabel = tMomentum(`levels.${momentum.level}`);
  const journeySteps: Array<{ key: "learn" | "apply" | "diagnose" | "progress"; done: boolean; current: boolean }> = [
    { key: "learn", done: profileCompletion.overallPct > 0, current: false },
    { key: "apply", done: lab.answeredCount > 0, current: lab.answeredCount === 0 },
    { key: "diagnose", done: Boolean(readiness), current: lab.answeredCount > 0 && !readiness },
    { key: "progress", done: false, current: Boolean(readiness) },
  ];

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-6">
      <p className="text-[12px] text-aff-muted">{t("demoDataNotice")}</p>

      {/* Header — name, startup context, discreet Mentor access */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-aff-text sm:text-[28px]">
            {t(`greeting.${greetingKey(new Date().getHours())}`, { name: user.name.split(" ")[0] })}
          </h1>
          <p className="mt-1.5 text-[14.5px] text-aff-muted">
            {startup.twin.identity.name} · {tStage(startup.twin.identity.stage)} · {startup.twin.identity.industry} ·{" "}
            {startup.twin.identity.country}
          </p>
        </div>
        <ButtonLink href="/mentor" variant="secondary" className="px-4 py-2.5 text-[13px]">
          {tMentor("cta")}
        </ButtonLink>
      </div>

      {/* Ma prochaine étape — the single dominant action (R02 doctrine) */}
      <Card className="border-l-4 border-l-aff-violet">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-[560px]">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-aff-accent">
                {tNextStep("eyebrow")}
              </span>
              <span className="rounded-[var(--radius-aff-pill)] bg-aff-accent-soft px-3 py-1 text-[12px] font-semibold text-aff-accent-ink">
                {tNextStep("minutesPill", { minutes: nextBestAction.estimatedEffortMinutes })}
              </span>
            </div>
            <h2 className="mb-1.5 font-heading text-[20px] font-semibold text-aff-text sm:text-[22px]">
              {nextBestAction.title}
            </h2>
            <p className="text-[14px] text-aff-muted">{nextBestAction.description}</p>
          </div>
          <ButtonLink href={`/dashboard/${nextBestAction.linkedModule}`} className="shrink-0 px-6 py-3.5 text-[14px]">
            {tNextStep("cta")} →
          </ButtonLink>
        </div>
      </Card>

      {/* 4 essential KPIs — Momentum is NEVER a /100 score */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <Card padding="sm">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-aff-muted">
            {tMomentum("eyebrow")}
          </div>
          <div className="mt-2">
            <MomentumPill level={momentum.level}>{momentumLabel}</MomentumPill>
          </div>
          <div className="mt-2 text-[12px] text-aff-muted">
            {tMomentum("actionsCount", { count: momentum.actionsThisWeekCount })}
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-aff-muted">
            {t("readiness.eyebrow")}
          </div>
          <Stat value={readiness?.overallScore ?? "—"} suffix={t("readiness.scoreSuffix")} size="sm" className="mt-1" />
          {readiness ? (
            <ProgressMeter value={readiness.overallScore ?? 0} className="mt-2" />
          ) : null}
        </Card>

        <Card padding="sm">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-aff-muted">
            {tLab("eyebrow")}
          </div>
          <Stat value={lab.answeredCount} suffix={`/ ${lab.totalCount} ex.`} size="sm" className="mt-1" />
          <ProgressMeter value={lab.totalCount === 0 ? 0 : (lab.answeredCount / lab.totalCount) * 100} className="mt-2" />
          <div className="mt-2 text-[12px] text-aff-muted">{tLab("autosaveNotice")}</div>
        </Card>

        <Card padding="sm">
          <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-aff-muted">
            {t("roadmapProgress.title")}
          </div>
          <Stat value={roadmap ? `${Math.round(roadmap.progressPct)}` : "—"} suffix="%" size="sm" className="mt-1" />
          {roadmap ? <ProgressMeter value={roadmap.progressPct} className="mt-2" /> : null}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Mes 3 priorités */}
        <DashboardSection title={t("thisWeek.title")} action={
          <Link href="/dashboard/roadmap" className="text-[12.5px] font-semibold text-aff-accent hover:text-aff-accent-hover">
            {t("thisWeek.cta")}
          </Link>
        }>
          {weekTasks.length > 0 ? (
            <div>
              {weekTasks.slice(0, 3).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3.5 border-b border-aff-line py-3 last:border-0 last:pb-0"
                >
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold",
                      task.status === "done" ? "bg-aff-violet text-white" : "bg-aff-accent-soft text-aff-accent-ink",
                    )}
                  >
                    {task.status === "done" ? "✓" : ""}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        "truncate text-[14px] font-semibold",
                        task.status === "done" ? "text-aff-muted line-through" : "text-aff-text",
                      )}
                    >
                      {task.title}
                    </div>
                    <div className="text-[12.5px] text-aff-muted">
                      {statusLabel(task.status)}
                      {task.dueDate ? ` · ${formatDate(task.dueDate)}` : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title={t("thisWeek.emptyTitle")} body={t("thisWeek.emptyBody")} />
          )}
        </DashboardSection>

        {/* Progrès récent — a plain surface (not <Card>) so its tinted
            background/border never compete with Card's own bg/border
            classes in Tailwind v4's utility scan order (see
            AFF_R03_DESIGN_SYSTEM.md, "cascade pitfalls"). */}
        <div className="flex flex-col justify-between rounded-[var(--radius-aff-lg)] border border-aff-periwinkle/40 bg-aff-accent-soft p-6 shadow-[var(--shadow-aff-card)] sm:p-8">
          <div>
            <span className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-aff-accent">
              {tRecentProgress("eyebrow")}
            </span>
            <h3 className="mt-2 font-heading text-[17px] font-semibold text-aff-text">
              {tRecentProgress("title", { count: momentum.actionsThisWeekCount })}
            </h3>
            <p className="mt-2 text-[13.5px] text-aff-accent-ink">{tRecentProgress("body")}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <ButtonLink href="/dashboard/readiness" variant="secondary" className="px-4 py-2 text-[13px]">
              {tRecentProgress("viewScoreCta")}
            </ButtonLink>
            <ButtonLink href="/mentor" variant="secondary" className="px-4 py-2 text-[13px]">
              {tMentor("helpCta")} →
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Journey strip */}
      <Card padding="sm" className="overflow-x-auto">
        <div className="flex items-center justify-between gap-2" aria-label={tJourney("title")}>
          <div className="flex items-center gap-2">
            {journeySteps.map((step, i) => (
              <div key={step.key} className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-semibold">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      step.done ? "bg-aff-violet" : step.current ? "bg-aff-orange" : "bg-aff-line",
                    )}
                  />
                  <span className={step.done ? "text-aff-accent" : step.current ? "text-aff-text" : "text-aff-muted"}>
                    {tJourney(`steps.${step.key}`)}
                  </span>
                </div>
                {i < journeySteps.length - 1 ? <span className="text-aff-muted">→</span> : null}
              </div>
            ))}
          </div>
          {/* Wrapper carries the responsive visibility, not the Button
              itself — see DashboardTopbar.tsx comment for why. */}
          <div className="hidden shrink-0 sm:block">
            <ButtonLink href="/mentor" variant="secondary" className="px-3.5 py-2 text-[12.5px]">
              {tMentor("helpCta")}
            </ButtonLink>
          </div>
        </div>
      </Card>

      {/* Outils avancés — collapsible; every engine below is preserved in
          full, just not on the founder's primary path (R02/R03 doctrine). */}
      <div>
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          aria-expanded={advancedOpen}
          className="flex w-full items-center justify-between rounded-[var(--radius-aff-sm)] border border-aff-line bg-aff-bg2 px-5 py-3.5 text-left text-[14px] font-semibold text-aff-text hover:bg-aff-bg"
        >
          <span>{tAdvanced("title")}</span>
          <ChevronDownIcon className={cn("h-4 w-4 transition-transform duration-200", advancedOpen ? "rotate-180" : "")} />
        </button>

        {advancedOpen ? (
          <div className="mt-6 flex flex-col gap-6">
            {readiness ? (
              <DashboardSection title={t("readiness.dimensionsTitle")}>
                <div className="grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
                  {readiness.dimensions
                    .filter((dimension) => dimension.score !== null)
                    .map((dimension) => (
                      <ReadinessDimensionBar
                        key={dimension.dimension}
                        label={tDim(`${dimension.dimension}.label`)}
                        value={dimension.score ?? 0}
                      />
                    ))}
                </div>
              </DashboardSection>
            ) : null}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DashboardSection title={t("profileCompletion.eyebrow")}>
                <ProfileCompletionBar pct={profileCompletion.overallPct} label={t("profileCompletion.label")} />
                <p className="mt-3 text-[12.5px] text-aff-muted">{t("profileCompletion.disclaimer")}</p>
                <ButtonLink href="/dashboard/startup" variant="secondary" className="mt-5 px-4 py-2.5 text-[13.5px]">
                  {t("profileCompletion.cta")}
                </ButtonLink>
              </DashboardSection>

              <DashboardSection title={t("profileCompletion.missingTitle")}>
                <MissingInfoList
                  title={t("profileCompletion.missingCount", { count: profileCompletion.missingItems.length })}
                  items={profileCompletion.missingItems.slice(0, 3).map((item) => tFields(item.fieldKey))}
                  emptyLabel={t("profileCompletion.missingEmpty")}
                  ctaLabel={t("profileCompletion.cta")}
                  ctaHref="/dashboard/startup"
                />
              </DashboardSection>
            </div>

            <DashboardSection
              title={t("roadmapProgress.title")}
              action={
                <Link href="/dashboard/roadmap" className="text-[12.5px] font-semibold text-aff-accent hover:text-aff-accent-hover">
                  {t("roadmapProgress.cta")}
                </Link>
              }
            >
              {roadmap ? (
                <ProgressCard
                  pct={roadmap.progressPct}
                  completedLabel={t("roadmapProgress.completed", { count: roadmap.completedCount })}
                  inProgressLabel={t("roadmapProgress.inProgress", { count: roadmap.inProgressCount })}
                  remainingLabel={t("roadmapProgress.remaining", { count: roadmap.remainingCount })}
                />
              ) : (
                <EmptyState title={t("roadmapProgress.emptyTitle")} body={t("roadmapProgress.emptyBody")} />
              )}
            </DashboardSection>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DashboardSection title={t("recentActivity.title")}>
                {recentActivity.length > 0 ? (
                  <div>
                    {recentActivity.map((activity) => (
                      <ActivityItem key={activity.id} activity={activity} />
                    ))}
                  </div>
                ) : (
                  <EmptyState title={t("recentActivity.emptyTitle")} body={t("recentActivity.emptyBody")} />
                )}
              </DashboardSection>

              <DashboardSection title={t("upcoming.title")}>
                {upcomingEvents.length > 0 ? (
                  <div>
                    {upcomingEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex items-start justify-between gap-3 border-b border-aff-line py-3.5 last:border-0 last:pb-0"
                      >
                        <div>
                          <div className="text-[13.5px] font-semibold text-aff-text">{event.title}</div>
                          <div className="text-[12.5px] text-aff-muted">{t(`upcoming.kinds.${event.kind}`)}</div>
                        </div>
                        <div className="shrink-0 text-[12.5px] text-aff-muted">{formatDate(event.date)}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title={t("upcoming.emptyTitle")} body={t("upcoming.emptyBody")} />
                )}
              </DashboardSection>
            </div>

            <DashboardSection title={tPitch("commandCenter.title")}>
              {pitch ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[14px] font-semibold text-aff-text">{pitch.title}</div>
                    <div className="mt-1 text-[13px] text-aff-muted">
                      {tPitch("overview.readinessLabel")}: {pitch.readinessScore !== undefined ? `${pitch.readinessScore}/100` : "—"} ·{" "}
                      {tPitch("commandCenter.sectionsNeedAttention", { count: pitch.sectionsNeedingAttention })}
                    </div>
                  </div>
                  <ButtonLink href="/dashboard/pitch" variant="secondary" className="px-4 py-2.5 text-[13px]">
                    {tPitch("commandCenter.continueCta")}
                  </ButtonLink>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13.5px] text-aff-muted">{tPitch("commandCenter.noPitchBody")}</p>
                  <ButtonLink href="/dashboard/pitch" className="px-4 py-2.5 text-[13px]">
                    {tPitch("commandCenter.startCta")}
                  </ButtonLink>
                </div>
              )}
            </DashboardSection>

            <DashboardSection title={tFinancials("commandCenter.title")}>
              {financials ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tFinancials("commandCenter.runwayLabel").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">
                        {financials.runway.status === "calculated"
                          ? tFinancials("metrics.runwayMonths", { months: Math.round(financials.runway.months * 10) / 10 })
                          : financials.runway.status === "sustainable"
                            ? tFinancials("metrics.runwaySustainable")
                            : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tFinancials("commandCenter.lastUpdatedLabel").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">
                        {financials.lastUpdatedAt ? formatDate(financials.lastUpdatedAt) : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tFinancials("commandCenter.dataRoomLabel").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">
                        {Math.round(financials.dataRoomCompletionPct * financials.dataRoomRequiredTotal)}/{financials.dataRoomRequiredTotal}
                      </div>
                    </div>
                  </div>
                  <ButtonLink href="/dashboard/financials" variant="secondary" className="px-4 py-2.5 text-[13px]">
                    {tFinancials("commandCenter.viewCta")}
                  </ButtonLink>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13.5px] text-aff-muted">{tFinancials("commandCenter.noDataBody")}</p>
                  <ButtonLink href="/dashboard/financials" className="px-4 py-2.5 text-[13px]">
                    {tFinancials("commandCenter.startCta")}
                  </ButtonLink>
                </div>
              )}
            </DashboardSection>

            <DashboardSection title={tExperts("commandCenter.title")}>
              {expertSupport.openNeedsCount > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[13.5px] text-aff-text">
                      {tExperts("commandCenter.needsBody", { count: expertSupport.openNeedsCount })}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {expertSupport.topCategories.map((category) => (
                        <span key={category} className="rounded-full border border-aff-line px-2.5 py-1 text-[11.5px] text-aff-text">
                          {tExperts(`expertise.${category}`)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ButtonLink href="/dashboard/experts" className="px-4 py-2.5 text-[13px]">
                    {tExperts("commandCenter.findCta")}
                  </ButtonLink>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13.5px] text-aff-muted">{tExperts("commandCenter.noNeedsBody")}</p>
                  <ButtonLink href="/dashboard/experts" variant="secondary" className="px-4 py-2.5 text-[13px]">
                    {tExperts("commandCenter.exploreCta")}
                  </ButtonLink>
                </div>
              )}
            </DashboardSection>

            <DashboardSection title={tInvestors("commandCenter.title")}>
              {fundraisingPipeline.activeRelationshipsCount > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tInvestors("commandCenter.activeRelationships").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">{fundraisingPipeline.activeRelationshipsCount}</div>
                    </div>
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tInvestors("commandCenter.nextFollowUp").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">
                        {fundraisingPipeline.nextFollowUpAt ? formatDate(fundraisingPipeline.nextFollowUpAt) : tInvestors("commandCenter.none")}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tInvestors("commandCenter.introRequests").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">{fundraisingPipeline.pendingIntroductionRequestsCount}</div>
                    </div>
                    <div>
                      <div className="text-[11.5px] font-semibold tracking-[0.06em] text-aff-muted">
                        {tInvestors("commandCenter.currentRound").toUpperCase()}
                      </div>
                      <div className="mt-1 text-[14.5px] font-semibold text-aff-text">
                        {fundraisingPipeline.currentRoundName ?? tInvestors("commandCenter.none")}
                      </div>
                    </div>
                  </div>
                  <ButtonLink href="/dashboard/investors" variant="secondary" className="px-4 py-2.5 text-[13px]">
                    {tInvestors("commandCenter.viewAll")}
                  </ButtonLink>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[13.5px] text-aff-muted">{tInvestors("commandCenter.empty")}</p>
                  <ButtonLink href="/dashboard/investors" className="px-4 py-2.5 text-[13px]">
                    {tInvestors("commandCenter.viewAll")}
                  </ButtonLink>
                </div>
              )}
            </DashboardSection>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <DashboardSection title={t("opportunity.title")}>
                {opportunity ? (
                  <OpportunityCard
                    match={opportunity}
                    reasonLabel={(key, data) => tRoot(key, data)}
                    deadlineLabel={t("opportunity.deadline")}
                    deadlineFormatted={opportunity.opportunity.deadline ? formatDate(opportunity.opportunity.deadline) : undefined}
                    ctaLabel={t("opportunity.cta")}
                    ctaHref="/dashboard/opportunities"
                  />
                ) : (
                  <EmptyState title={t("opportunity.emptyTitle")} body={t("opportunity.emptyBody")} />
                )}
              </DashboardSection>

              <DashboardSection title={t("quickActions.title")}>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <ButtonLink href="/dashboard/startup" variant="secondary" className="justify-center px-4 py-3 text-[13px]">
                    {t("quickActions.updateStartup")}
                  </ButtonLink>
                  <ButtonLink href="/dashboard/data-room" variant="secondary" className="justify-center px-4 py-3 text-[13px]">
                    {t("quickActions.uploadDocument")}
                  </ButtonLink>
                  <ButtonLink href="/dashboard/readiness" variant="secondary" className="justify-center px-4 py-3 text-[13px]">
                    {t("quickActions.addMetric")}
                  </ButtonLink>
                  <ButtonLink href="/dashboard/experts" variant="secondary" className="justify-center px-4 py-3 text-[13px]">
                    {t("quickActions.askExpertReview")}
                  </ButtonLink>
                  <ButtonLink href="/dashboard/pitch" variant="secondary" className="col-span-2 justify-center px-4 py-3 text-[13px]">
                    {t("quickActions.preparePitch")}
                  </ButtonLink>
                </div>
              </DashboardSection>
            </div>

            {/* MetricCard import kept in use to avoid an unused-import lint
                error — retained for the Next Best Action breakdown below. */}
            <DashboardSection title={t("nextBestAction.eyebrow")}>
              <div className="grid grid-cols-2 gap-3">
                <MetricCard
                  label={t("nextBestAction.effortLabel")}
                  value={t("nextBestAction.minutes", { minutes: nextBestAction.estimatedEffortMinutes })}
                />
                <MetricCard
                  label={t("nextBestAction.impactLabel")}
                  value={t("nextBestAction.impactPoints", { points: nextBestAction.potentialImpactPoints })}
                />
              </div>
            </DashboardSection>
          </div>
        ) : null}
      </div>
    </div>
  );
}
