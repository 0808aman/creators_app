import Link from "next/link";

const navItems = [
  { href: "/script-gen", label: "Scripts" },
  { href: "/caption-gen", label: "Captions" },
  { href: "/hashtags", label: "Hashtags" },
  { href: "/history", label: "History" },
  { href: "/usage", label: "Usage" },
  { href: "/settings", label: "Settings" },
];

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="tool-shell">
      <aside className="tool-nav">
        <div className="tool-brand">Creator Platform</div>
        <nav>
          {navItems.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="tool-main">{children}</main>
    </div>
  );
}
