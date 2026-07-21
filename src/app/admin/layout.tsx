import Link from "next/link";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-[#F5F3EC]">
      {session && (
        <header className="border-b border-[var(--paper-line)] bg-[var(--ink)] text-[var(--paper)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
            <div className="flex items-center gap-6">
              <Link href="/admin" className="font-display text-lg font-bold">
                ScholarVerse Admin
              </Link>
              <nav className="hidden gap-5 text-sm font-medium sm:flex">
                <Link href="/admin" className="hover:text-[var(--gold)]">Registrations</Link>
                <Link href="/admin/settings" className="hover:text-[var(--gold)]">Settings</Link>
              </nav>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-[var(--paper)]/70">{session.name}</span>
              <LogoutButton />
            </div>
          </div>
        </header>
      )}
      <div className="mx-auto max-w-7xl px-5 py-8">{children}</div>
    </div>
  );
}
