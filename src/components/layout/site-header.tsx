import Link from "next/link";

const navItems = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/cart", label: "السلة" },
  { href: "/checkout", label: "إتمام الطلب" },
];

export function SiteHeader() {
  return (
    <header className="border-b bg-white">
      <div className="bg-rose-700 py-2 text-center text-sm font-semibold text-white">
        توصيل مجاني
      </div>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link className="text-lg font-bold text-rose-700" href="/">
          Royal Wear
        </Link>
        <nav className="flex items-center gap-3 sm:gap-5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              className="text-sm font-medium text-neutral-700 transition hover:text-rose-700"
              href={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
