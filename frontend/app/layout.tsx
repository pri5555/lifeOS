import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";
import Link from "next/link";
import { LayoutDashboard, Camera, Settings, FolderOpen, Wallet, DollarSign, CreditCard } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Life OS - Finance Tracker",
  description: "Personal finance management system with burn rate analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className={inter.className}>
        <ReactQueryProvider>
          <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Navigation Bar */}
            <nav className="bg-slate-900/50 backdrop-blur-lg border-b border-slate-700/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                  <div className="flex items-center">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                      💎 Life OS
                    </h1>
                  </div>
                  <div className="flex space-x-4">
                    <NavLink href="/" icon={<LayoutDashboard size={18} />} label="儀表板" />
                    <NavLink href="/expenses" icon={<Wallet size={18} />} label="支出" />
                    <NavLink href="/receivables" icon={<DollarSign size={18} />} label="應收" />
                    <NavLink href="/credit-cards" icon={<CreditCard size={18} />} label="信用卡" />
                    <NavLink href="/snapshots" icon={<Camera size={18} />} label="快照" />
                  </div>
                </div>
              </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center space-x-2 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/50 hover:text-white transition-all"
    >
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}
