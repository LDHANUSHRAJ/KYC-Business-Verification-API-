"use client";

import { Home, Search, LayoutGrid, MessageSquare, Bell, Settings, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

const ITEMS = [
  { icon: Home, label: "Home" },
  { icon: Search, label: "Search" },
  { icon: LayoutGrid, label: "Docs" },
  { icon: MessageSquare, label: "Support" },
  { icon: Bell, label: "Alerts" },
];

export function IconRail() {
  const [active, setActive] = useState(0);

  return (
    <div className="hidden md:flex flex-col items-center gap-3 glass-dark rounded-full py-4 px-2.5">
      <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center mb-1">
        <ShieldCheck className="w-4 h-4 text-accent" strokeWidth={2.5} />
      </div>

      {ITEMS.map((item, i) => (
        <button
          key={item.label}
          onClick={() => setActive(i)}
          title={item.label}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-all",
            active === i ? "bg-white text-accent shadow-floaty" : "text-white/70 hover:text-white hover:bg-white/10"
          )}
        >
          <item.icon className="w-4 h-4" />
        </button>
      ))}

      <div className="w-6 h-px bg-white/20 my-1" />

      <button
        title="Settings"
        className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all"
      >
        <Settings className="w-4 h-4" />
      </button>
    </div>
  );
}
