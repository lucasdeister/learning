"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  buscarIdAplicacao,
  fetchPermissoesUsuario,
  handleLogoutApp,
  type PermissoesMap,
} from "./useAuthServices";

interface UseAuthApplicationProps {
  appName: string;
  enabled?: boolean;
}

interface UseAuthApplicationReturn {
  permissoes: PermissoesMap;
  isLoading: boolean;
  error: Error | null;
  hasPermissao: (nomePermissao: string, grupo: string) => boolean;
  buscarIdAplicacao: (nameApp: string) => Promise<number>;
  logout: () => Promise<void>;
}

export function useAuthApplication({ appName, enabled = true }: UseAuthApplicationProps): UseAuthApplicationReturn {

  const isProd = process.env.NODE_ENV === 'production'

  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const queryKey = useMemo(() => ["permissoes", appName, token], [appName, token]);

  const {
    data = {},
    isLoading,
    error,
  } = useQuery<PermissoesMap, Error>({
    queryKey,
    queryFn: () => fetchPermissoesUsuario(appName, token),
    refetchOnWindowFocus: false,
    enabled: isProd && enabled, // <- só valida em produção
  });

  function normalizar(str: string): string {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const hasPermissao = (nome: string, grupo: string): boolean => {
    if (!isProd) return true;

    if (!data) return false;

    const chave = `${normalizar(grupo)}-${normalizar(nome)}`;

    return Boolean(data[chave]);
  };

  const logout = async (): Promise<void> => {
    const application_id = await buscarIdAplicacao(appName);

    if (application_id <= 0) {
      throw new Error(`Não foi possível localizar a aplicação "${appName}"`);
    }

    await handleLogoutApp(application_id);
  };

  return {
    permissoes: data,
    isLoading,
    error: error ?? null,
    hasPermissao,
    buscarIdAplicacao,
    logout,
  };
}