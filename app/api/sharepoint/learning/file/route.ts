import { NextRequest, NextResponse } from "next/server";
import { getSharePointLearningFile } from "@/app/lib/sharepoint.server";

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get("path");

  if (!path) {
    return NextResponse.json({ erro: "Caminho do arquivo não informado." }, { status: 400 });
  }

  try {
    const graphResponse = await getSharePointLearningFile(path);
    const contentType = graphResponse.headers.get("content-type") ?? "application/octet-stream";
    const cacheControl = graphResponse.headers.get("cache-control") ?? "private, max-age=300";

    return new NextResponse(graphResponse.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": cacheControl,
      },
    });
  } catch (error) {
    console.error("Erro ao carregar arquivo do SharePoint:", error);

    return NextResponse.json(
      { erro: "Erro ao carregar arquivo do SharePoint." },
      { status: 500 }
    );
  }
}
