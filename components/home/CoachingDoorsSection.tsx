import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Door = { title: string; product: string; price: string; description: string };

export async function CoachingDoorsSection() {
  const t = await getTranslations("home.coachingDoors");
  const tc = await getTranslations("common");
  const doors = t.raw("doors") as Door[];

  return (
    <section className="px-6 py-16 sm:px-10 sm:py-24 lg:px-[120px]">
      <Container>
        <SectionHeading
          eyebrow={<Eyebrow>{t("eyebrow")}</Eyebrow>}
          body={t("body")}
          size="md"
        >
          {t("headline")}
        </SectionHeading>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {doors.map((door) => (
            <Card key={door.title} padding="md" className="flex flex-col">
              <h3 className="mb-2 font-heading text-lg font-semibold text-aff-text">
                {door.title}
              </h3>
              <p className="mb-4 flex-1 text-sm leading-relaxed text-aff-muted">
                {door.description}
              </p>
              <div className="mb-1 text-[13px] font-semibold text-aff-accent">{door.product}</div>
              <div className="font-serif text-xl text-aff-text">
                {door.price}
                {/\d/.test(door.price) ? ` ${tc("fcfa")}` : ""}
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10 text-center">
          <ButtonLink href="/mentor" variant="secondary">
            {t("cta")}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
