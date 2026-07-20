'use client';

import { Suspense } from "react";
import React from "react";
import ItemNav from "./ItemNav/ItemNav";
import { FaHouse } from 'react-icons/fa6';
import { CiLogout } from "react-icons/ci";
import { useAuthApplication } from "@/app/hooks/auth/useAuthApplication";
import Loading from "../Loading/Loading";
import { FaBookReader, FaBook } from "react-icons/fa";
import { SubmenuItem } from "@/app/components/Submenu/Submenu";
import { RiAdminFill } from "react-icons/ri";

interface OpcaoNav {
  titulo: string;
  url: string;
  icone: React.ReactNode;
  submenu?: SubmenuItem[];
}

function NavContent() {
  const isProduction = process.env.NODE_ENV === "production";

  const { logout } = useAuthApplication({ appName: "learning", enabled: true });

  const isAdmin = true; //colocar para buscar este valor de forma dinâmica

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      window.close();
    } catch (error) {
      console.error("Erro ao deslogar:", error);
    }
  };

  const arrayOpcoes: OpcaoNav[] = [
    { titulo: "Início", url: "/", icone: <FaHouse /> },
    { titulo: "Cursos", url: "/Cursos", icone: <FaBook /> },
    { titulo: "Meu aprendizado", url: "/MeuAprendizado", icone: <FaBookReader /> },
    ...(isAdmin ? [
        { titulo: "Admin Cursos", url: "/AdminCurso", icone: <RiAdminFill /> },
        { titulo: "Admin Formulários", url: "/AdminFormulario", icone: <RiAdminFill /> }
    ]
      : []),
  ];

  return (
    <nav className="flex items-center w-full justify-between">
      <ul className="flex gap-x-8 font-medium text-lg h-10 rounded relative left-8 items-center">
        {arrayOpcoes.map((item, index) => (
          <ItemNav
            key={index}
            titulo={item.titulo}
            url={item.url}
            icone={item.icone}
            submenu={item.submenu ?? []}
          />
        ))}

        {isProduction && (
          <li className="flex items-center gap-x-2 cursor-pointer hover:text-red-500 transition-colors" onClick={handleLogout}>
            <CiLogout />
            <span>Sair</span>
          </li>
        )}
      </ul>
    </nav>
  );
}

function Nav() {
  return (
    <Suspense fallback={<Loading texto="Carregando..." isLoading={true} />}>
      <NavContent />
    </Suspense>
  );
}

export default Nav;
