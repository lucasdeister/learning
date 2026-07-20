'use client';

import { useRef, useState, useEffect, useMemo } from "react";
import { FaChevronDown } from "react-icons/fa";
import { useQuery, type QueryKey } from "@tanstack/react-query";

type OptionBase = { value: string; label: string };

type SelectProps<T> = {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onChangeItem?: (item: T) => void; // ✅ novo
  placeholder?: string;
  disabled?: boolean;
  queryKey: QueryKey// ✅ chave do cache
  loadOptions: () => Promise<T[]>; // ✅ função genérica pra buscar
  getOptionLabel: (item: T) => string;
  getOptionValue: (item: T) => string;
  enabled?: boolean;
  tamanho_especifico?: boolean;           // opcional: só buscar quando quiser
};

export default function Select<T>({
  id,
  name,
  value,
  onChange,
  placeholder = "Selecione",
  disabled = false,
  queryKey,
  loadOptions,
  getOptionLabel,
  getOptionValue,
  onChangeItem,
  enabled = true,
  tamanho_especifico
}: SelectProps<T>) {

  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [aberto, setAberto] = useState(false);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  const shouldFetch = enabled && (!disabled || value !== "");

  const { data, isFetching, isError } = useQuery({
    queryKey,
    queryFn: loadOptions,
    enabled: shouldFetch,
    staleTime: 60 * 1000,
  });

  const options: OptionBase[] = useMemo(() => {
    return (data ?? []).map((item) => ({
      value: String(getOptionValue(item)),
      label: String(getOptionLabel(item)),
    }));
  }, [data, getOptionLabel, getOptionValue]);

  const selectedLabel = useMemo(() => {
    const found = options.find((o) => o.value === value);
    return found?.label ?? "";
  }, [options, value]);

  // Só pra fechar ao clicar fora (não é carregamento)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setAberto(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!aberto) return;

    const atualizarPosicaoMenu = () => {
      const rect = buttonRef.current?.getBoundingClientRect();

      if (!rect) return;

      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    };

    atualizarPosicaoMenu();
    window.addEventListener("resize", atualizarPosicaoMenu);
    window.addEventListener("scroll", atualizarPosicaoMenu, true);

    return () => {
      window.removeEventListener("resize", atualizarPosicaoMenu);
      window.removeEventListener("scroll", atualizarPosicaoMenu, true);
    };
  }, [aberto]);

  const handleSelect = (newValue: string) => {
    onChange(newValue);

    const itemSelecionado = (data ?? []).find((item) => String(getOptionValue(item)) === newValue);
    if (itemSelecionado && onChangeItem) onChangeItem(itemSelecionado);

    setAberto(false);
  };

  const buttonText = disabled
    ? (selectedLabel || value || placeholder)
    : isFetching
      ? "Carregando..."
      : isError
        ? "Erro ao carregar"
        : (selectedLabel || value || placeholder);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={buttonRef}
        type="button"
        id={id}
        name={name}
        disabled={disabled}
        onClick={() => !disabled && setAberto((prev) => !prev)}
        className={`flex ${tamanho_especifico ? 'w-20' : 'w-full'} gap-x-2 h-12 justify-between items-center rounded-md border border-gray-300
         ${disabled ? 'bg-gray-200' : 'bg-white'} font-medium text-sm text-gray-700 shadow-sm hover:bg-gray-100 focus:outline-none px-3 appearance-none
          ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {buttonText}
        <FaChevronDown />
      </button>

      {aberto && !disabled && !isFetching && !isError && (
        <div
          className="fixed rounded-md bg-white shadow-lg z-50 border border-gray-300"
          style={{
            top: menuPosition.top,
            left: menuPosition.left,
            width: menuPosition.width,
          }}
        >
          <ul className={`flex flex-col max-h-32 overflow-y-auto`}>
            {options.map((opt) => (
              <li
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`cursor-pointer appearance-none px-3 py-2 text-sm rounded hover:bg-blue-100 ${value === opt.value ? "bg-gray-100" : ""}`}>
                {opt.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
