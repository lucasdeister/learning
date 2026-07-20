import "server-only";
import { getGraphToken } from "./msgraph";

const SHAREPOINT_LEARNING_BASE_PATH = "TDI/Learning";
const SHAREPOINT_LEARNING_SUBFOLDERS = ["imagens", "videos", "documentos"];

export async function getSite(hostname: string, sitePath: string) {
    
  const token = await getGraphToken();

  const resp = await fetch(`https://graph.microsoft.com/v1.0/sites/${hostname}:${sitePath}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  const bodyText = await resp.text();
  if (!resp.ok) {
    throw new Error(`Graph erro (${resp.status}): ${bodyText}`);
  }

  return JSON.parse(bodyText);
}

function getLearningDriveId() {
  const driveId = process.env.SHAREPOINT_DRIVE_ID;

  if (!driveId) {
    throw new Error("SHAREPOINT_DRIVE_ID não configurado.");
  }

  return driveId;
}

function normalizePath(path: string) {
  return path
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .join("/");
}

function getParentPath(path: string) {
  const parts = normalizePath(path).split("/");
  parts.pop();

  return parts.join("/");
}

function getNameFromPath(path: string) {
  return normalizePath(path).split("/").at(-1) ?? "";
}

export function slugifySharePointName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\\/:*?"<>|#%{}~&]/g, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase() || "curso";
}

export function getCourseFolderPath(courseId: number, courseName: string) {
  return `${SHAREPOINT_LEARNING_BASE_PATH}/curso-${courseId}-${slugifySharePointName(courseName)}`;
}

export function getCourseFolderPathFromLearningFilePath(path: string) {
  const normalizedPath = normalizePath(path);
  const parts = normalizedPath.split("/");
  const courseFolderName = parts[2] ?? "";

  if (
    parts[0] !== "TDI" ||
    parts[1] !== "Learning" ||
    !courseFolderName.startsWith("curso-")
  ) {
    return "";
  }

  return `${parts[0]}/${parts[1]}/${courseFolderName}`;
}

export function getLearningFileProxyUrl(path: string) {
  return `/api/sharepoint/learning/file?path=${encodeURIComponent(normalizePath(path))}`;
}

export function getLearningFilePathFromProxyUrl(url: string) {
  const trimmedUrl = url.trim();

  if (!trimmedUrl) return "";

  try {
    const parsedUrl = new URL(trimmedUrl, "http://local");
    const path = parsedUrl.searchParams.get("path") ?? "";

    return normalizePath(path);
  } catch {
    return "";
  }
}

async function graphFetch(url: string, init?: RequestInit) {
  const token = await getGraphToken();

  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
}

async function createFolderIfMissing(path: string) {
  const driveId = getLearningDriveId();
  const normalizedPath = normalizePath(path);
  const parentPath = getParentPath(normalizedPath);
  const folderName = getNameFromPath(normalizedPath);

  const endpoint = parentPath
    ? `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${encodeURIComponent(parentPath).replace(/%2F/g, "/")}:/children`
    : `https://graph.microsoft.com/v1.0/drives/${driveId}/root/children`;

  const resp = await graphFetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: folderName,
      folder: {},
      "@microsoft.graph.conflictBehavior": "fail",
    }),
  });

  if (resp.ok || resp.status === 409) {
    return;
  }

  const text = await resp.text();
  throw new Error(`Erro ao criar pasta no SharePoint (${resp.status}): ${text}`);
}

export async function ensureCourseSharePointFolder(courseId: number, courseName: string) {
  const courseFolderPath = getCourseFolderPath(courseId, courseName);

  await createFolderIfMissing(courseFolderPath);

  for (const subfolder of SHAREPOINT_LEARNING_SUBFOLDERS) {
    await createFolderIfMissing(`${courseFolderPath}/${subfolder}`);
  }

  return courseFolderPath;
}

export async function uploadCourseImageToSharePoint(courseId: number, courseName: string, file: File) {
  const driveId = getLearningDriveId();
  const courseFolderPath = await ensureCourseSharePointFolder(courseId, courseName);
  const extension = file.name.split(".").at(-1) || "png";
  const fileName = `imagem-curso.${extension}`;
  const filePath = `${courseFolderPath}/imagens/${fileName}`;
  const uploadPath = encodeURIComponent(normalizePath(filePath)).replace(/%2F/g, "/");

  const resp = await graphFetch(
    `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${uploadPath}:/content`,
    {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
      body: await file.arrayBuffer(),
    }
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Erro ao enviar imagem para o SharePoint (${resp.status}): ${text}`);
  }

  return {
    path: normalizePath(filePath),
    url: getLearningFileProxyUrl(filePath),
  };
}

export async function uploadSubsectionContentToSharePoint(
  courseId: number,
  courseName: string,
  subsectionId: number,
  subsectionName: string,
  file: File
) {
  const driveId = getLearningDriveId();
  const courseFolderPath = await ensureCourseSharePointFolder(courseId, courseName);
  const extension = file.name.split(".").at(-1) || "bin";
  const subfolder = file.type.startsWith("video/")
    ? "videos"
    : file.type.startsWith("image/")
      ? "imagens"
      : "documentos";
  const fileName = `subsecao-${subsectionId}-${slugifySharePointName(subsectionName)}.${extension}`;
  const filePath = `${courseFolderPath}/${subfolder}/${fileName}`;
  const uploadPath = encodeURIComponent(normalizePath(filePath)).replace(/%2F/g, "/");

  const resp = await graphFetch(
    `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${uploadPath}:/content`,
    {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
      body: await file.arrayBuffer(),
    }
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Erro ao enviar conteúdo para o SharePoint (${resp.status}): ${text}`);
  }

  return {
    path: normalizePath(filePath),
    url: getLearningFileProxyUrl(filePath),
  };
}

export async function getSharePointLearningFile(path: string) {
  const driveId = getLearningDriveId();
  const filePath = encodeURIComponent(normalizePath(path)).replace(/%2F/g, "/");

  const resp = await graphFetch(
    `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${filePath}:/content`
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Erro ao buscar arquivo no SharePoint (${resp.status}): ${text}`);
  }

  return resp;
}

export async function deleteSharePointLearningFile(path: string) {
  const normalizedPath = normalizePath(path);

  if (!normalizedPath.startsWith(`${SHAREPOINT_LEARNING_BASE_PATH}/`)) {
    return false;
  }

  const driveId = getLearningDriveId();
  const filePath = encodeURIComponent(normalizedPath).replace(/%2F/g, "/");

  const resp = await graphFetch(
    `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${filePath}`,
    {
      method: "DELETE",
    }
  );

  if (resp.ok || resp.status === 404) {
    return true;
  }

  const text = await resp.text();
  throw new Error(`Erro ao excluir arquivo no SharePoint (${resp.status}): ${text}`);
}

export async function deleteSharePointLearningCourseFolder(path: string) {
  const normalizedPath = normalizePath(path);

  if (!normalizedPath.startsWith(`${SHAREPOINT_LEARNING_BASE_PATH}/curso-`)) {
    return false;
  }

  const driveId = getLearningDriveId();
  const folderPath = encodeURIComponent(normalizedPath).replace(/%2F/g, "/");

  const resp = await graphFetch(
    `https://graph.microsoft.com/v1.0/drives/${driveId}/root:/${folderPath}`,
    {
      method: "DELETE",
    }
  );

  if (resp.ok || resp.status === 404) {
    return true;
  }

  const text = await resp.text();
  throw new Error(`Erro ao excluir pasta do curso no SharePoint (${resp.status}): ${text}`);
}
