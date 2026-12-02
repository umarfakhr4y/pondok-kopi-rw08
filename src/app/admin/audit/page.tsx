import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { AuditLog } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  const logs = (data as AuditLog[] | null) ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Log Aktivitas Admin (Audit Trail)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Riwayat 50 perubahan data terakhir yang dilakukan oleh pengurus RW.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {logs.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Belum ada catatan aktivitas admin.
          </p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="p-4 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">
                  {log.actor_name ?? "Admin"}{" "}
                  <span className="font-normal text-slate-500">melakukan</span>{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-emerald-800">
                    {log.action}
                  </code>{" "}
                  pada{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5">
                    {log.entity_type}
                  </code>
                </span>
                <span className="text-slate-400 shrink-0">
                  {formatDate(log.created_at, true)}
                </span>
              </div>
              {log.details && Object.keys(log.details).length > 0 && (
                <p className="text-slate-500 font-mono truncate">
                  {JSON.stringify(log.details)}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
