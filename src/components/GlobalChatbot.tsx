"use client";

import { usePathname } from "next/navigation";
import { DndChatbot } from "@/components/DndChatbot";

export function GlobalChatbot() {
  const pathname = usePathname();
  const pageHasContextualChat =
    pathname === "/dashboard" ||
    (pathname.startsWith("/characters/") && pathname !== "/characters/new");

  return pageHasContextualChat ? null : <DndChatbot />;
}

