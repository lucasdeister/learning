import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import Label from "../Label/Label";
import Campo from "../Campo/Campo";
import Select from "../Select/Select";
import RadioButton from "../RadioButton/RadioButton";
import Loading from "../Loading/Loading";

import IFormulario from "@/app/Interface/IFormulario";
import ISecao from "@/app/Interface/ISecao";
import { useLearningContext } from "@/app/context/LearningContext";

export interface FormSubSecaoRef {
  submitForm: () => Promise<boolean>;
}

interface FormSubSecaoProps {
  idCursoAtual?: number | null;
  secaoIdInicial?: number;

  id?: number;
  nome?: string;
  tempo?: number;
  url?: string;
  secaoId?: number;
  tipo?: "CONTEUDO" | "FORMULARIO";
  formularioId?: number | null;
}

type SecaoOption = {
  value: string;
  label: string;
};

type FormularioOption = {
  value: string;
  label: string;
};

type SubSecaoPayload = {
  nome: string;
  tempo: number;
  url: string;
  secaoId: number;
  tipo: "CONTEUDO" | "FORMULARIO";
  formularioId: number | null;
};

type OrigemConteudo = "ARQUIVO" | "URL";

const opcoesTipoSubsecao: { id: string; label: string; value: "CONTEUDO" | "FORMULARIO" }[] = [
  { id: "tipo_conteudo", label: "Conteúdo", value: "CONTEUDO" },
  { id: "tipo_formulario", label: "Formulário", value: "FORMULARIO" },
];

const opcoesOrigemConteudo: { id: string; label: string; value: OrigemConteudo }[] = [
  { id: "origem_arquivo", label: "Arquivo", value: "ARQUIVO" },
  { id: "origem_url", label: "URL externa", value: "URL" },
];

function obterCaminhoArquivo(urlArquivo?: string) {
  const url = urlArquivo?.trim();

  if (!url) return "";

  try {
    const urlParseada = new URL(url, "http://local");

    return urlParseada.searchParams.get("path") ?? urlParseada.pathname;
  } catch {
    return url.split("?")[0].split("#")[0];
  }
}

function obterNomeArquivo(urlArquivo?: string) {
  const caminho = obterCaminhoArquivo(urlArquivo);
  const nomeArquivo = caminho.split("/").filter(Boolean).pop() ?? "";

  return decodeURIComponent(nomeArquivo);
}

function ehArquivoLearning(urlArquivo?: string) {
  return obterCaminhoArquivo(urlArquivo).startsWith("TDI/Learning/");
}

const FormSubSecao = forwardRef<FormSubSecaoRef, FormSubSecaoProps>(
  (
    {
      idCursoAtual,
      id,
      nome = "",
      tempo,
      url = "",
      secaoId,
      secaoIdInicial,
      tipo = "CONTEUDO",
      formularioId,
    },
    ref
  ) => {
    const [nomeSubsecao, setNomeSubsecao] = useState("");
    const [tempoSubsecao, setTempoSubsecao] = useState("");
    const [urlConteudo, setUrlConteudo] = useState("");
    const [arquivoConteudo, setArquivoConteudo] = useState<File | null>(null);
    const [origemConteudo, setOrigemConteudo] = useState<OrigemConteudo>("ARQUIVO");
    const [idSecaoSelecionada, setIdSecaoSelecionada] = useState("");
    const [tipoSubsecao, setTipoSubsecao] = useState<"CONTEUDO" | "FORMULARIO">("CONTEUDO");
    const [idFormularioSelecionado, setIdFormularioSelecionado] = useState("");
    const [salvandoSubsecao, setSalvandoSubsecao] = useState(false);

    const {
      notify,
      subModal,
    } = useLearningContext();

    const queryClient = useQueryClient();

    const { data: secoes = [] } = useQuery<ISecao[]>({
      queryKey: ["secao", idCursoAtual],
      queryFn: async () => {
        if (!idCursoAtual) return [];

        const res = await fetch(`/api/secao?id_curso=${idCursoAtual}`);

        if (!res.ok) {
          throw new Error("Erro ao buscar seções");
        }

        return res.json();
      },
      enabled: !!idCursoAtual,
    });

    const { data: formularios = [] } = useQuery<IFormulario[]>({
      queryKey: ["formulario"],
      queryFn: async () => {
        const res = await fetch("/api/formulario");

        if (!res.ok) {
          throw new Error("Erro ao buscar formulários");
        }

        return res.json();
      },
    });

    function converterMinutosParaTime(minutos: number): string {
      const horas = Math.floor(minutos / 60);
      const minutosRestantes = minutos % 60;

      return `${String(horas).padStart(2, "0")}:${String(
        minutosRestantes
      ).padStart(2, "0")}`;
    }

    function converterTimeParaMinutos(time: string): number {
      if (!time) return 0;

      const [horas, minutos] = time.split(":").map(Number);

      return horas * 60 + minutos;
    }

    function handleChangeTipoSubsecao(valor: "CONTEUDO" | "FORMULARIO") {
      setTipoSubsecao(valor);

      if (valor === "CONTEUDO") {
        setIdFormularioSelecionado("");
        return;
      }
    }

    useEffect(() => {
      setNomeSubsecao(nome);

      setTempoSubsecao(tempo !== undefined && tempo !== null ? converterMinutosParaTime(tempo) : "");

      setUrlConteudo(url);
      setArquivoConteudo(null);
      setOrigemConteudo(!url || ehArquivoLearning(url) ? "ARQUIVO" : "URL");

      setIdSecaoSelecionada(secaoId ? String(secaoId) : "");

      setTipoSubsecao(tipo === "FORMULARIO" ? "FORMULARIO" : "CONTEUDO");

      setIdFormularioSelecionado(formularioId ? String(formularioId) : "");
    }, [nome, tempo, url, secaoId, tipo, formularioId]);

    useEffect(() => {
      if (secaoIdInicial && !secaoId) {
        setIdSecaoSelecionada(String(secaoIdInicial));
      }
    }, [secaoIdInicial, secaoId]);

    const handleSalvarSubSecao = async (): Promise<boolean> => {
      if (salvandoSubsecao) return false;

      if (
        !nomeSubsecao.trim() ||
        !tempoSubsecao.trim() ||
        !idSecaoSelecionada
      ) {
        notify("Erro", "Preencha os dados da subseção corretamente.");
        return false;
      }

      if (
        tipoSubsecao === "CONTEUDO" &&
        origemConteudo === "URL" &&
        !urlConteudo.trim()
      ) {
        notify("Erro", "Informe a URL do conteúdo.");
        return false;
      }

      if (
        tipoSubsecao === "CONTEUDO" &&
        origemConteudo === "ARQUIVO" &&
        !urlConteudo.trim() &&
        !arquivoConteudo
      ) {
        notify("Erro", "Selecione o arquivo do conteúdo.");
        return false;
      }

      if (tipoSubsecao === "FORMULARIO" && !idFormularioSelecionado) {
        notify("Erro", "Selecione um formulário.");
        return false;
      }

      if (!idCursoAtual) {
        notify("Erro", "Curso não identificado.");
        return false;
      }

      const objSubSecao: SubSecaoPayload = {
        nome: nomeSubsecao.trim(),
        tempo: converterTimeParaMinutos(tempoSubsecao),
        url: tipoSubsecao === "CONTEUDO" ? urlConteudo.trim() : "",
        secaoId: Number(idSecaoSelecionada),
        tipo: tipoSubsecao,
        formularioId: tipoSubsecao === "FORMULARIO" ? Number(idFormularioSelecionado) : null,
      };

      try {
        setSalvandoSubsecao(true);

        const formData = new FormData();

        formData.append("nome", objSubSecao.nome);
        formData.append("tempo", String(objSubSecao.tempo));
        formData.append("url", objSubSecao.url);
        formData.append("secaoId", String(objSubSecao.secaoId));
        formData.append("tipo", objSubSecao.tipo);
        formData.append("formularioId", objSubSecao.formularioId ? String(objSubSecao.formularioId) : "");

        if (arquivoConteudo && tipoSubsecao === "CONTEUDO" && origemConteudo === "ARQUIVO") {
          formData.append("arquivo", arquivoConteudo);
        }

        let resposta: Response;

        if (subModal === "CriarSubsecao") {
          resposta = await fetch("/api/criarSubsecao", {
            method: "POST",
            body: formData,
          });
        } else if (subModal === "EditarSubsecao") {
          if (!id) {
            notify("Erro", "Subseção não identificada para edição.");
            return false;
          }

          formData.append("id_entidade", String(id));

          resposta = await fetch("/api/editarSubsecao", {
            method: "PUT",
            body: formData,
          });
        } else {
          return false;
        }

        const data = await resposta.json();

        if (!resposta.ok) {
          throw new Error(data?.erro || data?.error || "Erro ao salvar subseção.");
        }

        await queryClient.invalidateQueries({
          queryKey: ["subsecao", idCursoAtual],
        });

        notify("Sucesso", subModal === "CriarSubsecao" ? "Registro criado com sucesso!" : "Salvo com sucesso!");
        return true;
      } catch (error) {
        console.error(error);
        notify("Erro", "Erro ao salvar subseção.");
        return false;
      } finally {
        setSalvandoSubsecao(false);
      }
    };

    useImperativeHandle(ref, () => ({
      submitForm: handleSalvarSubSecao,
    }));

    return (
      <form className="flex flex-col h-fit w-full bg-white">
        <Loading isLoading={salvandoSubsecao} texto="Salvando subseção" />

        <div className="container_campo">
          <Label nome_campo="Nome da subseção" htmlFor="nome_subsecao" />

          <Campo
            tipo="text"
            id="nome_subsecao"
            name="nome_subsecao"
            value={nomeSubsecao}
            metodo={(v) => setNomeSubsecao(String(v))}
          />
        </div>

        <div className="container_campo">
          <Label nome_campo="Seção" htmlFor="id_secao" />

          <Select<SecaoOption>
            key={`${idCursoAtual}-${secoes.map((s) => s.id).join("-")}`}
            value={idSecaoSelecionada}
            onChange={setIdSecaoSelecionada}
            placeholder="Selecione"
            queryKey={[
              "secoes-do-curso",
              idCursoAtual,
              secoes.map((s) => s.id).join("-"),
            ]}
            loadOptions={async () =>
              secoes.map((secao) => ({
                value: String(secao.id),
                label: secao.nome,
              }))
            }
            getOptionLabel={(o) => o.label}
            getOptionValue={(o) => o.value}
          />
        </div>

        <div className="container_campo">
          <Label nome_campo="Tempo estimado" htmlFor="tempo_subsecao" />

          <Campo
            tipo="time"
            id="tempo_subsecao"
            name="tempo_subsecao"
            value={tempoSubsecao}
            metodo={(v) => setTempoSubsecao(String(v))}
          />
        </div>

        <div className="container_campo">
          <Label nome_campo="Tipo da subseção" htmlFor="tipo_conteudo" />

          <RadioButton
            name="tipo_subsecao"
            value={tipoSubsecao}
            options={opcoesTipoSubsecao}
            onChange={handleChangeTipoSubsecao}
          />
        </div>

        {tipoSubsecao === "CONTEUDO" && (
          <>
            <div className="container_campo">
              <Label nome_campo="Origem do conteúdo" htmlFor="origem_arquivo" />

              <RadioButton
                name="origem_conteudo"
                value={origemConteudo}
                options={opcoesOrigemConteudo}
                onChange={setOrigemConteudo}
              />
            </div>

            {origemConteudo === "ARQUIVO" && (
              <div className="container_campo">
                <Label nome_campo="Arquivo do conteúdo" htmlFor="arquivo_conteudo" />

                <div className="flex h-12 w-full items-center overflow-hidden rounded border border-gray-300 bg-white shadow-sm">
                  <label
                    htmlFor="arquivo_conteudo"
                    className="flex h-full shrink-0 cursor-pointer items-center bg-blue-50 px-4 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                  >
                    Selecionar arquivo
                  </label>

                  <span
                    className="min-w-0 flex-1 truncate px-3 text-sm text-gray-700"
                    title={arquivoConteudo?.name || obterNomeArquivo(urlConteudo) || "Nenhum ficheiro selecionado"}
                  >
                    {arquivoConteudo?.name || obterNomeArquivo(urlConteudo) || "Nenhum ficheiro selecionado"}
                  </span>

                  <input
                    id="arquivo_conteudo"
                    name="arquivo_conteudo"
                    type="file"
                    className="sr-only"
                    onChange={(event) => setArquivoConteudo(event.target.files?.[0] ?? null)}
                  />
                </div>
              </div>
            )}

            {origemConteudo === "URL" && (
              <div className="container_campo">
                <Label nome_campo="URL do conteúdo" htmlFor="url_conteudo" />

                <Campo
                  tipo="text"
                  id="url_conteudo"
                  name="url_conteudo"
                  value={urlConteudo}
                  metodo={(v) => setUrlConteudo(String(v))}
                />
              </div>
            )}
          </>
        )}

        {tipoSubsecao === "FORMULARIO" && (
          <div className="container_campo">
            <Label nome_campo="Formulário" htmlFor="id_formulario" />

            <Select<FormularioOption>
              key={`formularios-${formularios.map((formulario) => formulario.id).join("-")}`}
              value={idFormularioSelecionado}
              onChange={setIdFormularioSelecionado}
              placeholder="Selecione"
              queryKey={[
                "formularios-subsecao",
                formularios.map((formulario) => formulario.id).join("-"),
              ]}
              loadOptions={async () =>
                formularios.map((formulario) => ({
                  value: String(formulario.id),
                  label: formulario.nome,
                }))
              }
              getOptionLabel={(o) => o.label}
              getOptionValue={(o) => o.value}
            />
          </div>
        )}
      </form>
    );
  }
);

FormSubSecao.displayName = "FormSubSecao";

export default FormSubSecao;
