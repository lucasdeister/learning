'use client';

import React, { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import Submenu, { SubmenuItem } from "@/app/components/Submenu/Submenu";

interface ItemNavProps {
  titulo: string;
  url: string;
  icone: React.ReactNode;
  submenu?: SubmenuItem[];
}

function ItemNav({ titulo, url, icone, submenu }: ItemNavProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = useMemo(() => {
    if (!submenu?.length) return pathname === url;

    return submenu.some((s) => pathname === s.url) || pathname === url || pathname.startsWith("/Analises");
  }, [pathname, submenu, url]);

  const baseClass = `relative flex justify-center items-center cursor-pointer rounded transition-all duration-200 px-3
     ${isActive ? "border-b-2 border-b-green-600 rounded-b-none leading-10" : "hover:bg-slate-200 text-slate-600 p-2"}`;

  const trigger = (
    <div className="flex items-center">
      {icone}
      <span className="text-slate-600 mx-2 select-none">{titulo}</span>
    </div>
  );

  // Se não tem submenu, é só navegar normal
  if (!submenu?.length) {
    return (
      <li className={baseClass} onClick={() => router.push(url)}>
        {trigger}
      </li>
    );
  }

  // Se tem submenu, usa o componente reutilizável
  return (
    <li className={baseClass}>
      <Submenu
        trigger={trigger}
        items={submenu ?? []}
        abrirModo="hover"
        classNameTrigger="flex items-center"
        align="left"
      />
    </li>
  );
}

export default ItemNav;