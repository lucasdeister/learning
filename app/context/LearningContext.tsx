"use client";

import { createContext, useContext, ReactNode, useState } from "react";
// import IOrgao from "../interface/IOrgao";
// import IModalidade from "../interface/IModalidade";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import ISecao from "../Interface/ISecao";
import ICurso from "../Interface/ICurso";
import ISubSecao from "../Interface/ISubSecao";
import IFormulario from "../Interface/IFormulario";

type EntidadeGenerica = ICurso | ISecao | ISubSecao | IFormulario | null;
type NormalizarModo = "lower" | "capitalize";

interface LearningContextProps {
  loading: boolean;
  setLoading: (loading: boolean) => void;
  // listaLicitacao: ILicitacao[];
  // setListaLicitacao: (lista: ILicitacao[]) => void;
  modalAberto: boolean;
  setModalAberto: (modalAberto: boolean) => void;
  opcaoModal: string;
  setOpcaoModal: (opcaoModal: string) => void;
  tituloModal: string;
  setTituloModal: (tituloModal: string) => void;
  entidadeEditando: EntidadeGenerica;
  setEntidadeEditando: (entidadeEditando: EntidadeGenerica) => void
  notify: (status: string, message: string | ReactNode) => void;
  exportarPdfGeneric: <T extends object>(dados: T[], nome: string) => void;
  buscarDados: <T>(endpoint: string, ids?: string, voltaDiretorio?: boolean) => Promise<T[]>;
  criarEntidade: <T>(endpoint: string, objeto: T, mensagemSucesso?: string) => Promise<T>;
  editarEntidade: <T>(endpoint: string, id: number, objeto: T, mensagemSucesso?: string) => Promise<T>;
  formatarData(data: Date | string): string;
  selectedIdsLicitacao: number[];
  setSelectedIdsLicitacao: React.Dispatch<React.SetStateAction<number[]>>;
  escondeConfirmarCancelar: boolean;
  setEscondeConfirmarCancelar: (escondeConfirmarCancelar: boolean) => void;
  desativarCampo: boolean;
  setDesativarCampo: (desativarCampo: boolean) => void;
  handleUpload: (codigo_licitacao: string, sigla_analise: string, anexo: File) => void;
  handleBaixarAnexosLicitacao: (id_licitacao: number, codigo_licitacao: string) => void;
  esconderHeader: boolean;
  setEsconderHeader: (esconderHeader: boolean) => void;
  id_curso_atual: number;
  setIdCursoAtual: (id_curso_atual: number) => void;
  submodalAberto: boolean;
  setSubModalAberto: (submodalAberto: boolean) => void;
  tituloSubModal: string;
  setTituloSubModal: (tituloSubModal: string) => void;
  subModal: string;
  setSubModal: (subModal: string) => void;
  normalizarEntity: (str: string, modo: NormalizarModo) => string;
  idSecao: number;
  setIdSecao: (idSecao: number) => void;
  idSubSecao: number;
  setIdSubSecao: (idSubSecao: number) => void;
  converterTempoParaMinutos: (tempo: string | number | null | undefined) => number;
  formatarTempoTotal: (minutos: number) => string;
  formatarTempoSubsecao: (tempo: string | number | null | undefined) => string;
}

type ExportarTabelaArgs<T extends object> = {
  dados: T[];
  nome: string;
};


export const LearningContext = createContext<LearningContextProps | undefined>(
  undefined
);

interface LearningProviderProps {
  children: ReactNode;
}

export const LearningProvider = ({ children }: LearningProviderProps) => {
  const [loading, setLoading] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [opcaoModal, setOpcaoModal] = useState("");
  const [tituloModal, setTituloModal] = useState("");
  const [entidadeEditando, setEntidadeEditando] = useState<EntidadeGenerica>(null);
  const [selectedIdsLicitacao, setSelectedIdsLicitacao] = useState<number[]>([]);
  const [escondeConfirmarCancelar, setEscondeConfirmarCancelar] = useState(false);
  const [desativarCampo, setDesativarCampo] = useState(false);
  const [esconderHeader, setEsconderHeader] = useState(false);
  const [id_curso_atual, setIdCursoAtual] = useState(0);
  const [submodalAberto, setSubModalAberto] = useState<boolean>(false);
  const [tituloSubModal, setTituloSubModal] = useState('');
  const [subModal, setSubModal] = useState('');
  const [idSecao, setIdSecao] = useState(0);
  const [idSubSecao, setIdSubSecao] = useState(0);

  function formatarData(data: Date | string): string {
    const dataLocal = data instanceof Date ? data : new Date(data);

    const dia = String(dataLocal.getUTCDate()).padStart(2, '0');
    const mes = String(dataLocal.getUTCMonth() + 1).padStart(2, '0');
    const ano = dataLocal.getUTCFullYear();

    const horas = String(dataLocal.getUTCHours()).padStart(2, '0');
    const minutos = String(dataLocal.getUTCMinutes()).padStart(2, '0');

    return `${dia}/${mes}/${ano} - ${horas}:${minutos}`;
  }

  function converterTempoParaMinutos(tempo: string | number | null | undefined): number {

    if (!tempo) return 0;

    if (typeof tempo === 'number') {
      return tempo;
    }

    if (tempo.includes(':')) {
      const partes = tempo.split(':').map(Number);

      const horas = partes[0] ?? 0;
      const minutos = partes[1] ?? 0;
      const segundos = partes[2] ?? 0;

      return horas * 60 + minutos + Math.floor(segundos / 60);
    }

    return Number(tempo) || 0;
  }

  function formatarTempoTotal(minutos: number): string {

    if (minutos < 60) {
      return `${minutos} min`;
    }

    const horas = Math.floor(minutos / 60);
    const minutosRestantes = minutos % 60;

    if (minutosRestantes === 0) {
      return `${horas} hora${horas > 1 ? 's' : ''}`;
    }

    return `${horas}h ${minutosRestantes}min`;
  }

  function formatarTempoSubsecao(tempo: string | number | null | undefined): string {

    const minutos = converterTempoParaMinutos(tempo);

    return formatarTempoTotal(minutos);
  }


  async function buscarDados<T>(endpoint: string, ids?: string, voltaDiretorio?: boolean): Promise<T[]> {

    let chamada = '';

    if (voltaDiretorio) {
      chamada = `../api/` + endpoint
    } else {
      chamada = `api/` + endpoint
    }

    if (ids) {
      chamada = `api/` + endpoint + `?lista_ids=` + ids
    }

    const response = await fetch(chamada);

    if (!response.ok) {
      throw new Error(`Erro ao buscar dados de ${endpoint}`);
    }

    const data: T[] = await response.json();
    return data ?? [];
  }

  const criarEntidade = async <T,>(endpoint: string, objeto: T): Promise<T> => {

    const resposta = await fetch(`/api/criar${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(objeto),
    });

    const data = await resposta.json();

    if (!resposta.ok) {
      throw new Error(data?.erro || 'Erro ao criar registro');
    }

    notify('Sucesso', 'Registro criado com sucesso!');
    return data;
  };

  const editarEntidade = async <T,>(endpoint: string, id_entidade: number, objEntidade: T): Promise<T> => {

    const resposta = await fetch(`/api/editar${endpoint}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_entidade, objEntidade }),
    });

    const data = await resposta.json();

    if (!resposta.ok) {
      throw new Error(data?.erro || 'Erro ao atualizar registro');
    }

    notify('Sucesso', 'Salvo com sucesso!');
    return data;
  };

  const notify = (status: string, message: string | ReactNode) => {
    switch (status) {
      case 'Erro':
        toast.error(message);
        break;
      case 'Warning':
        toast.warning(message);
        break;
      default:
        toast.success(message);
        break;
    }
  };

  function exportarPdf<T extends object>({ dados, nome }: ExportarTabelaArgs<T>) {

    if (!dados.length) {
      console.warn("Nenhum dado para exportar.");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text(`Relatório - ${nome}`, 14, 18);

    const colunas = Object.keys(dados[0]).map((key) => key.toUpperCase());
    const linhas = dados.map((item) => Object.values(item));

    autoTable(doc, {
      head: [colunas],
      body: linhas,
      startY: 28,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [53, 77, 133] },
    });

    doc.save(`${nome}.pdf`);
  }

  const exportarPdfGeneric = <T extends object>(dados: T[], nome: string) => {
    exportarPdf<T>({ dados, nome });
  };

  async function handleUpload(codigo_licitacao: string, sigla_analise: string, anexo: File) {
    if (!anexo) return;

    const fd = new FormData();
    fd.append("file", anexo);

    const hostname = "gruponolasco.sharepoint.com";
    const sitePath = "/sites/GrupoScalle-TDI";
    const folderPath = "TDI/Gestão de Licitações";

    const resp = await fetch(`/api/sharepoint/upload?hostname=${encodeURIComponent(hostname)}&sitePath=${encodeURIComponent(sitePath)}&folderPath=${encodeURIComponent(folderPath)}&codigo_licitacao=${codigo_licitacao.trim()}&sigla_analise=${encodeURIComponent(sigla_analise)}`, { method: "POST", body: fd });

    const data = await resp.json();

    if (!data.ok) {
      console.error(data.error);
      notify('Erro', data.error);
      return;
    }
  }


  async function baixarZip(nomes: string[], codigo_licitacao: string): Promise<void> {

    const folderPath = "TDI/Gestão de Licitações";

    const res = await fetch("/api/sharepoint/baixarAnexosZip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nomes, pasta: folderPath }),
    });

    if (!res.ok) throw new Error("Erro ao baixar anexos");

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `anexos_${codigo_licitacao}.zip`;
    a.click();

    window.URL.revokeObjectURL(url);
  }

  async function handleBaixarAnexosLicitacao(id: number, codigo_licitacao: string): Promise<void> {

    const arrayNomesAnexos = await obterNomesAnexos(id)

    if (arrayNomesAnexos.length < 1) {
      notify("Warning", "Esta licitação não possui anexos!")
    } else {
      baixarZip(arrayNomesAnexos, codigo_licitacao);
    }
  }

  async function obterNomesAnexos(id_licitacao: number): Promise<string[]> {
    const resp = await fetch(`api/obterAnexos?id_licitacao=${encodeURIComponent(id_licitacao)}`);

    if (!resp.ok) {
      throw new Error("Erro ao buscar análises");
    }

    const data = await resp.json();

    // Garante que é array
    if (!Array.isArray(data)) return [];

    return data;
  }

  async function verificarSeCodigoLicitacaoExiste(codigo_licitacao: string): Promise<boolean> {
    const resp = await fetch(`api/obterLicitacaoPorCodigo?codigo_licitacao=${encodeURIComponent(codigo_licitacao)}`);

    if (!resp.ok) {
      throw new Error("Erro ao buscar licitação");
    }

    const data = await resp.json();

    return data.existe;
  }



  function normalizarEntity(str: string, modo: NormalizarModo = "lower"): string {
    if (!str) return "";

    const palavras = str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(" ")
      .filter(s => s.trim().length > 0);

    if (modo === "capitalize") {
      return palavras
        .map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
        .join("");
    }

    // modo "lower"
    return palavras
      .map(p => p.toLowerCase())
      .join("");
  }


  return (
    <LearningContext.Provider
      value={{
        notify, loading, setLoading, modalAberto, setModalAberto, opcaoModal, setOpcaoModal, tituloModal, setTituloModal,
        exportarPdfGeneric, buscarDados, idSecao, setIdSecao, idSubSecao, setIdSubSecao, criarEntidade,
        editarEntidade, formatarData, normalizarEntity, selectedIdsLicitacao, setSelectedIdsLicitacao, escondeConfirmarCancelar,
        setEscondeConfirmarCancelar, desativarCampo, setDesativarCampo, handleUpload, handleBaixarAnexosLicitacao, esconderHeader,
        setEsconderHeader, id_curso_atual, setIdCursoAtual, submodalAberto, tituloSubModal, setSubModalAberto, setTituloSubModal,
        entidadeEditando, setEntidadeEditando, subModal, setSubModal, converterTempoParaMinutos, formatarTempoTotal, formatarTempoSubsecao
      }}>
      {children}
    </LearningContext.Provider>
  );
};

export const useLearningContext = () => {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error("useLearningContext deve ser usado dentro de um LearningProvider");
  }
  return context;
};
