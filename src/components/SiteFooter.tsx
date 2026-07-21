export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--paper-line)] bg-[var(--ink)] text-[var(--paper)]">
      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="font-display text-lg font-semibold">ScholarVerse</div>
            <p className="mt-2 text-sm text-[var(--paper)]/70">
              Raising Scholar Commandos — scholarship and admission coaching for
              Class VI–X students in Uttara and surrounding areas.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-[var(--gold)]">
              Quick links
            </div>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--paper)]/80">
              <li><a href="/register" className="hover:text-white">Register for the mock test</a></li>
              <li><a href="/status" className="hover:text-white">Check registration status</a></li>
              <li><a href="/admin/login" className="hover:text-white">Admin panel</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-[var(--gold)]">
              Need help?
            </div>
            <p className="mt-2 text-sm text-[var(--paper)]/80">
              Message us on WhatsApp for any registration or payment issue.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-white/10 pt-5 text-xs text-[var(--paper)]/50">
          © {new Date().getFullYear()} ScholarVerse. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
