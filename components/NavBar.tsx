"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const links = [
  { href: "/habits", label: "Habits" },
  { href: "/stats", label: "Stats" },
  { href: "/settings/reminders", label: "Reminders" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div className="flex items-center gap-6">
        <span className="font-semibold text-indigo-600">Focus</span>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`text-sm ${pathname.startsWith(l.href) ? "font-medium text-indigo-600" : "text-gray-600"}`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-sm text-gray-500 hover:text-gray-800">
        Sign out
      </button>
    </nav>
  );
}
