import { createSupabaseAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  let isHealthy = false;
  let reason: string | null = null;

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 1,
    });

    if (error) {
      reason = error.message;
    } else {
      isHealthy = true;
    }
  } catch (error) {
    reason = error instanceof Error ? error.message : "Unknown error";
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Supabase Health</h1>
      <p className={`mt-4 ${isHealthy ? "text-green-700" : "text-red-700"}`}>
        Status: {isHealthy ? "OK" : "DOWN"}
      </p>
      {reason ? <p className="mt-2 text-sm">Reason: {reason}</p> : null}
    </main>
  );
}
