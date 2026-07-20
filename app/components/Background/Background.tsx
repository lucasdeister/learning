"use client";

import { usePathname } from "next/navigation";

type LayoutProps = {
  children: React.ReactNode;
};

export default function Background({ children }: LayoutProps) {
  const pathname = usePathname();
  const aplicarBackground = pathname === "/";

  return (
    <main className={`flex flex-col items-center justify-start w-full ${aplicarBackground ? "h-80 md:h-230" : "min-h-0"}`}
      style={ aplicarBackground ? {
              backgroundImage: "url('/img/background.png')",
              backgroundRepeat: "no-repeat"
            }
          : { backgroundColor: "#ffffff" }
      }>
      {children}
    </main>
  );
}