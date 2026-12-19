import type {
  ApplyToPitchFormData,
  JoinCommunityFormData,
  SubmissionResult,
} from "@/types/forms";

async function submit(
  kind: "community" | "pitch",
  data: JoinCommunityFormData | ApplyToPitchFormData,
): Promise<SubmissionResult> {
  try {
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, data }),
    });

    if (!response.ok) {
      return { ok: false, error: "notification_failed" };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "network_error" };
  }
}

export async function submitCommunityApplication(
  data: JoinCommunityFormData,
): Promise<SubmissionResult> {
  return submit("community", data);
}

export async function submitPitchApplication(
  data: ApplyToPitchFormData,
): Promise<SubmissionResult> {
  return submit("pitch", data);
}
