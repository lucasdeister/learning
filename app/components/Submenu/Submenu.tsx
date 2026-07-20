'use client';

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Botao from "../Botao/Botao";

export type SubmenuItem = {
    titulo: string;
    url?: string;
    onClick?: () => void;
    icone?: React.ReactNode;
};

type AbrirModo = "hover" | "click";

interface SubmenuProps {
    trigger: React.ReactNode;          // o que aparece (ex: ícone + texto)
    items: SubmenuItem[];              // opções do submenu
    abrirModo?: AbrirModo;             // default: hover
    classNameTrigger?: string;         // classes do wrapper do trigger
    classNamePopover?: string;         // classes do popover
    align?: "left" | "right";          // alinhamento do popover
    closeOnItemClick?: boolean;
    url?: string
    onClick?: () => void;
}

export default function Submenu({
    trigger,
    items,
    abrirModo = "hover",
    classNameTrigger = "",
    classNamePopover = "",
    align = "left",
    url,
    onClick
    // closeOnItemClick = true,
}: SubmenuProps) {
    const router = useRouter();
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const [open, setOpen] = useState(false);

    const pathname = usePathname();

    // function handleNavigate(url: string) {
    //     if (closeOnItemClick) setOpen(false);
    //     router.push(url);
    // }

    // Fecha ao clicar fora
    useEffect(() => {
        function onDocMouseDown(e: MouseEvent) {
            if (!wrapperRef.current) return;
            if (!wrapperRef.current.contains(e.target as Node)) setOpen(false);
        }
        document.addEventListener("mousedown", onDocMouseDown);
        return () => document.removeEventListener("mousedown", onDocMouseDown);
    }, []);

    // Fecha no ESC
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, []);

    const popoverAlignClass = align === "right" ? "right-0" : "left-0";

    const handleClick = (): void => {
        if (url) {
            router.push(url);
        } else if (onClick) {
            onClick();
        }
    };

    return (
        <div
            ref={wrapperRef}
            className={`relative ${classNameTrigger}`}
            onMouseEnter={() => abrirModo === "hover" && setOpen(true)}
            onClick={(e) => {
                if (abrirModo !== "click") return;
                e.stopPropagation();
                setOpen((prev) => !prev);
            }}
        >
            {/* Trigger */}
            {trigger}

            {/* Popover */}
            <div
                className={`absolute ${popoverAlignClass} top-11 z-50 ${open ? "block" : "hidden"} ${classNamePopover}`}
                onClick={(e) => e.stopPropagation()}
                onMouseLeave={() => {
                    setOpen(false);
                }}
            >
                <div className="min-w-64 rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
                    <ul className="py-1">
                        {items.map((op, index) => (
                            <li
                                key={(op.url ?? op.titulo) + index}
                                className="px-2 py-2 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                onClick={() => {
                                    setOpen(false);

                                    if (op.url) router.push(op.url);
                                    else if (op.onClick) op.onClick();
                                }}
                            >
                                <div className={`flex items-center w-full ${pathname === op.url ? "border-b-2 border-green-600" : ""}`}>
                                    {op.icone && <span className="mr-2 flex items-center">{op.icone}</span>}
                                    <Botao style="px-2 cursor-pointer" texto={op.titulo} tipo="button" />
                                </div>
                            </li>
                        ))}

                    </ul>

                </div>
            </div>
        </div>
    );
}