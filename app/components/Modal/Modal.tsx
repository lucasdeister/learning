import { ReactNode } from "react";
import Botao from "../Botao/Botao";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titulo?: string;
  children: ReactNode;
}

export default function Modal({ isOpen, onClose, titulo, children }: ModalProps) {
  if (!isOpen) return null;

  const tamanhosPorEntidade: Record<string, string> = {
    curso: "h-[65%] w-[50%] md:w-[75%] lg:h-[90%] lg:w-[75%]",
    seção: "h-[50%] w-[80%] md:w-[75%] lg:h-[45%] lg:w-[25%]",
    subseção: "h-[50%] w-[80%] md:w-[75%] lg:h-[90%] lg:w-[30%]",
    formulário: "h-[95vh] w-[92vw] md:w-[78vw] xl:w-[62vw] 2xl:w-[52vw]"
  };

  function obterTamanhoPorTitulo(titulo?: string) {

    if (!titulo) return null;

    const entidade = titulo
      .toLowerCase()
      .replace("criar ", "")
      .replace("editar ", "")
      .trim();

    return tamanhosPorEntidade[entidade];
  }

  const tamanhoModal = obterTamanhoPorTitulo(titulo) ?? "h-[42%] w-[80%] md:w-[75%] lg:w-[25%]";

  return (
    <div className="flex items-center justify-center fixed inset-0 z-50 bg-black/50">
      <div className={`bg-white rounded-lg shadow-lg relative ${tamanhoModal} text-gray-500 flex flex-col overflow-hidden`}>
        <div className="flex min-h-14 border-b border-slate-300 justify-between items-center px-4">
          <h2 className="text-2xl text-gray-700 font-bold">{titulo}</h2>
          <Botao style="text-gray-500 hover:text-red-500 text-4xl cursor-pointer transition-colors ease-in leading-none" texto="&times;" onClick={onClose} tipo="button" />
        </div>
        <div className="flex flex-1 min-h-0 justify-center overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
