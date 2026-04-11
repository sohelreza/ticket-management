"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!session) return null;

  const isAdmin = session.user.role === "ADMIN";
  const isAgent = session.user.role === "AGENT";

  const linkClass = (href: string) =>
    `text-sm ${pathname === href ? "text-blue-600 font-medium" : "text-gray-600 hover:text-gray-900"}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-lg font-bold text-gray-900">
              TicketFlow
            </Link>
            <div className="hidden md:flex items-center gap-4">
              <Link href="/dashboard" className={linkClass("/dashboard")}>
                Dashboard
              </Link>
              <Link
                href="/dashboard/tickets"
                className={linkClass("/dashboard/tickets")}
              >
                {isAdmin || isAgent ? "Assigned" : "Tickets"}
              </Link>
              {(isAdmin || isAgent) && (
                <Link
                  href="/dashboard/tickets/all"
                  className={linkClass("/dashboard/tickets/all")}
                >
                  All Tickets
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/dashboard/users"
                  className={linkClass("/dashboard/users")}
                >
                  Users
                </Link>
              )}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {session.user.name}{" "}
              <span className="text-xs text-gray-400">
                ({session.user.role})
              </span>
            </span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Sign Out
            </button>
          </div>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-gray-600 text-sm"
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 px-4 py-3 space-y-2">
            <Link
              href="/dashboard"
              className="block text-sm text-gray-600"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/tickets"
              className="block text-sm text-gray-600"
              onClick={() => setMenuOpen(false)}
            >
              {isAdmin || isAgent ? "Assigned" : "Tickets"}
            </Link>
            {(isAdmin || isAgent) && (
              <Link
                href="/dashboard/tickets/all"
                className="block text-sm text-gray-600"
                onClick={() => setMenuOpen(false)}
              >
                All Tickets
              </Link>
            )}
            {isAdmin && (
              <Link
                href="/dashboard/users"
                className="block text-sm text-gray-600"
                onClick={() => setMenuOpen(false)}
              >
                Users
              </Link>
            )}
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2">
                {session.user.name} ({session.user.role})
              </p>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="text-sm text-red-600"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
