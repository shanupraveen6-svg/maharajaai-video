'use client';

/** One activity record from the store's log (workspace payload `activity`). */
export type ActivityRecord = {
  type: string;
  label: string;
  createdAt: string;
  metadata?: Record<string, string | number | boolean | null | undefined>;
};

const SHOWN: Record<string, string> = {
  'try-on': 'Try-On made',
  'image-failed': 'Image failed',
  'live-failed': 'Live Try-On did not start',
  'video-master': 'AI Video portrait made',
  'video-ready': 'AI Video ready',
  'video-failed': 'AI Video failed',
  'go-live': 'Sent to Go Live',
};

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : '');

/**
 * TryFocus admin → Plan: the store's recent looks and live starts, newest first, in plain words. Each Try-On
 * shows the garment picked, the photo the engine used and how the engine ran; each failure its reason. Used
 * to check a test run without reading server logs. Refreshes with the workspace (every 15 seconds).
 */
export default function RecentActivity({ items }: { items: ActivityRecord[] }) {
  const rows = items.filter((item) => SHOWN[item.type]).slice(0, 50);
  return (
    <section className="tf-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Recent activity</h2>
        <p className="text-sm text-muted">Newest first · updates every 15 seconds</p>
      </div>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nothing yet. Looks and live starts appear here as they happen.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {rows.map((item, index) => {
            const meta = item.metadata || {};
            const failed = item.type.endsWith('failed');
            const garment = [text(meta.garmentTitle), text(meta.garmentSku) && `(${text(meta.garmentSku)})`].filter(Boolean).join(' ');
            const photo = text(meta.garmentPhoto).split('/').pop() || '';
            const detail = failed
              ? text(meta.reason) || text(meta.error) || item.label
              : text(meta.engine) || text(meta.provider);
            return (
              <li key={`${item.createdAt}-${index}`} className="grid gap-1 py-2.5 text-sm sm:grid-cols-[7.5rem_11rem_1fr]">
                <span className="tabular-nums text-muted">{new Date(item.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                <span className={`font-semibold ${failed ? 'text-danger' : 'text-ink'}`}>{SHOWN[item.type]}</span>
                <span className="min-w-0 break-words text-ink">
                  {garment && <span className="font-semibold">{garment}</span>}
                  {photo && <span className="text-muted"> · photo {photo}</span>}
                  {text(meta.surface) && <span className="text-muted"> · {text(meta.surface)}</span>}
                  {detail && <span className="block text-muted">{detail}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
