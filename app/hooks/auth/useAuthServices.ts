import API_URL from "@/app/lib/config";

export type PermissoesMap = Record<string, boolean>;

export async function fetchMe(token: string | null): Promise<number> {
  const res = await fetch(`${API_URL}api/me?token=${token ?? ""}`, {
    method: "GET",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Usuário não autenticado");
  }

  const data = await res.json();
  return data.user.id;
}

export async function buscarIdAplicacao(nameApp: string): Promise<number> {
  try {
    const response = await fetch(
      `${API_URL}api/applications/obterId?name=${encodeURIComponent(nameApp)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }
    );

    if (!response.ok) {
      return -1;
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error("Erro ao buscar ID da aplicação:", error);
    return -1;
  }
}

export async function fetchPermissoesUsuario(
  appName: string,
  token: string | null
): Promise<PermissoesMap> {
  const id_user = await fetchMe(token);
  const id_app = await buscarIdAplicacao(appName);

  if (id_app <= 0) {
    throw new Error(`Não foi possível localizar a aplicação "${appName}"`);
  }

  function normalizar(str: string): string {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  const response = await fetch(
    `${API_URL}api/permissoes?user_id=${id_user}&application_id=${id_app}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Erro ao carregar permissões");
  }

  const permissoes: { name: string; group: string }[] = await response.json();

  return permissoes.reduce((acc, item) => {
    acc[`${normalizar(item.group)}-${normalizar(item.name)}`] = true;
    return acc;
  }, {} as PermissoesMap);
}

export async function handleLogoutApp(application_id: number): Promise<void> {
  const response = await fetch(`${API_URL}api/logout-app`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ application_id }),
  });

  if (!response.ok) {
    throw new Error("Erro ao deslogar da aplicação");
  }
}