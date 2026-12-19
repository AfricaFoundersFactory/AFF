"use client";

import { useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";
import { simulateDemoPaymentResultAction } from "@/lib/actions/bookings";

export function DemoCheckoutActions({
  bookingId,
  providerRef,
  succeedLabel,
  failLabel,
}: {
  bookingId: string;
  providerRef: string;
  succeedLabel: string;
  failLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function simulate(succeeded: boolean) {
    startTransition(async () => {
      await simulateDemoPaymentResultAction(bookingId, providerRef, succeeded);
      router.push(`/mentor/book/confirmation/${bookingId}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button block disabled={isPending} onClick={() => simulate(true)}>
        {succeedLabel}
      </Button>
      <Button block variant="secondary" disabled={isPending} onClick={() => simulate(false)}>
        {failLabel}
      </Button>
    </div>
  );
}
