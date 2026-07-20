import Label from "../Label/Label";
import Campo from "../Campo/Campo";
import TextArea from "../TextArea/TextArea";
import Select from "../Select/Select";
import ICurso from "@/app/Interface/ICurso";

type SetorOption = {
  value: string;
  label: string;
};

interface AbaCursoProps {
  curso: ICurso;
  setor: string;
  setSetor: (value: string) => void;
  handleChangeCurso: <K extends keyof ICurso>(campo: K, valor: ICurso[K]) => void;
  imagemCurso: File | null;
  handleChangeImagemCurso: (file: File | null) => void;
}

function obterNomeImagemCurso(urlImagem?: string) {
  const url = urlImagem?.trim();

  if (!url) return "";

  const caminho = (() => {
    try {
      const urlParseada = new URL(url, "http://local");

      return urlParseada.searchParams.get("path") ?? urlParseada.pathname;
    } catch {
      return url.split("?")[0].split("#")[0];
    }
  })();

  const nomeArquivo = caminho.split("/").filter(Boolean).pop() ?? "";

  return decodeURIComponent(nomeArquivo);
}

export default function AbaCurso({
  curso,
  setor,
  setSetor,
  handleChangeCurso,
  imagemCurso,
  handleChangeImagemCurso
}: AbaCursoProps) {
  const nomeImagemCurso = imagemCurso?.name || obterNomeImagemCurso(curso.url_img);

  return (
    <div className="grid h-full w-full grid-cols-3 grid-rows-[auto_1fr]">
      <div className="container_campo h-full">
        <Label nome_campo="Nome" htmlFor="nome_curso" />
        <Campo
          tipo="text"
          id="nome_curso"
          name="nome_curso"
          value={curso.nome ?? ""}
          metodo={(v) => handleChangeCurso("nome", String(v))}
        />
      </div>

      <div className="container_campo">
        <Label nome_campo="Imagem do curso" htmlFor="imagem_curso" />
        <div className="flex h-12 items-center overflow-hidden rounded border border-gray-300 bg-white shadow-sm">
          <label className="flex h-full shrink-0 cursor-pointer items-center bg-blue-50 px-4
                 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                 htmlFor="imagem_curso">Selecionar imagem
          </label>

          <span
            className="min-w-0 flex-1 truncate px-3 text-sm text-gray-700"
            title={nomeImagemCurso || "Nenhum ficheiro selecionado"}
          >
            {nomeImagemCurso || "Nenhum ficheiro selecionado"}
          </span>

          <input
            id="imagem_curso"
            name="imagem_curso"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => handleChangeImagemCurso(event.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      <div className="container_campo">
        <Label nome_campo="Setor" htmlFor="setor" />
        <Select<SetorOption>
          value={setor}
          onChange={setSetor}
          placeholder="Selecione"
          queryKey={["setores"]}
          loadOptions={async () => [
            { value: "ADM", label: "ADM" },
            { value: "Financeiro", label: "Financeiro" },
            { value: "Controladoria", label: "Controladoria" },
          ]}
          getOptionLabel={(o) => o.label}
          getOptionValue={(o) => o.value}
        />
      </div>

      <div className="container_campo col-span-3 flex min-h-0 flex-col">
        <Label nome_campo="Descrição" htmlFor="descricao" />

        <div className="flex-1 min-h-0">
          <TextArea
            id="descricao"
            name="descricao"
            value={curso.descricao ?? ""}
            metodo={(v) => handleChangeCurso("descricao", String(v))}
          />
        </div>
      </div>
    </div>
  );
}
