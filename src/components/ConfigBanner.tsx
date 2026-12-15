import { AlertTriangle } from 'lucide-react';

export function ConfigBanner() {
  return (
    <div
      role="alert"
      className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="text-xs leading-relaxed">
          <p className="font-semibold text-amber-900">
            Supabase environment variables not configured
          </p>
          <p className="mt-1 text-amber-800">
            Copy <code className="rounded bg-amber-100 px-1 py-0.5">.env.example</code>{' '}
            to <code className="rounded bg-amber-100 px-1 py-0.5">.env</code> and
            provide <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_URL</code>{' '}
            and <code className="rounded bg-amber-100 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>{' '}
            to enable authentication and PostgreSQL persistence.
          </p>
        </div>
      </div>
    </div>
  );
}
