import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Menu, Package } from "lucide-react";
import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";

export default function Layout() {
  const [open, setOpen] = useState(true);

  return (
    <div className="flex h-screen bg-neutral-100 text-neutral-800">
      {/* Sidebar */}
      <aside
        className={cn(
          "border-r bg-white shadow-sm transition-all duration-300 flex flex-col",
          open ? "w-64" : "w-20"
        )}
      >
        <div className="flex items-center gap-3 p-4 border-b">
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-xl hover:bg-neutral-100"
          >
            <Menu className="size-5" />
          </button>
          {open && (
            <div className="transition-opacity duration-300">
              <Logo className="w-28" />
            </div>
          )}
        </div>

        <nav className="flex flex-col gap-1 p-4">
          <Link
            to="/dashboard/products"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium hover:bg-neutral-100 transition-all",
              !open && "justify-center"
            )}
          >
            <Package className="size-5" />
            {open && "Products"}
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm">
          <h1 className="text-xl font-semibold">Products Dashboard</h1>
          <div className="text-sm text-neutral-600">User Profile</div>
        </header>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}