import { useEffect, useRef, useState } from "react";
import ConfirmarCancelar from "./ConfirmarCancelar/ConfirmarCancelar";
import { useLearningContext } from "@/app/context/LearningContext";

import FormCurso, { FormCursoRef } from "../FormCurso/FormCurso";
import FormSecao, { FormSecaoRef } from "../FormCurso/FormSecao";
import FormSubSecao, { FormSubSecaoRef } from "../FormCurso/FormSubSecao";
import FormFormulario, { FormFormularioRef } from "../FormFormulario/FormFormulario";

interface ModalContentProps {
  opcaoModal: string;
  idCursoAtual?: number | null;
  secaoIdInicial?: number;

  fecharModal(): void;
}

function ModalContent({
  fecharModal,
  opcaoModal,
  idCursoAtual,
  secaoIdInicial,
}: ModalContentProps) {
  const { entidadeEditando } = useLearningContext();

  const formCursoRef = useRef<FormCursoRef>(null);
  const formSecaoRef = useRef<FormSecaoRef>(null);
  const formSubSecaoRef = useRef<FormSubSecaoRef>(null);
  const formFormularioRef = useRef<FormFormularioRef>(null);


  const [entidadeInicial, setEntidadeInicial] = useState(entidadeEditando);

  useEffect(() => {
    setEntidadeInicial(entidadeEditando);
  }, [opcaoModal]);

  

  async function handleConfirmarModal() {
    let sucesso = false;

    if (opcaoModal.includes("Curso") && formCursoRef.current) {
      sucesso = await formCursoRef.current.submitForm();
    } else if (
      opcaoModal.includes("Secao") &&
      !opcaoModal.includes("Subsecao") &&
      formSecaoRef.current
    ) {
      sucesso = await formSecaoRef.current.submitForm();
    } else if (opcaoModal.includes("Subsecao") && formSubSecaoRef.current) {
      sucesso = await formSubSecaoRef.current.submitForm();
    } else if (opcaoModal.includes("Formulario") && formFormularioRef.current) {
      sucesso = await formFormularioRef.current.submitForm();
    }

    if (sucesso) {
      fecharModal();
    }
  }

  return (
    <div className="flex w-full h-full min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 justify-center overflow-auto">
      {opcaoModal.includes("Curso") && (
        <FormCurso
          ref={formCursoRef}
          id={
            opcaoModal === "EditarCurso" &&
              entidadeInicial &&
              "id" in entidadeInicial
              ? entidadeInicial.id
              : undefined
          }
          nome={
            opcaoModal === "EditarCurso" &&
              entidadeInicial &&
              "nome" in entidadeInicial
              ? entidadeInicial.nome
              : ""
          }
          descricao={
            opcaoModal === "EditarCurso" &&
              entidadeInicial &&
              "descricao" in entidadeInicial
              ? entidadeInicial.descricao
              : ""
          }
          setor={
            opcaoModal === "EditarCurso" &&
              entidadeInicial &&
              "setor" in entidadeInicial
              ? entidadeInicial.setor
              : ""
          }
          url_img={
            opcaoModal === "EditarCurso" &&
              entidadeInicial &&
              "url_img" in entidadeInicial
              ? entidadeInicial.url_img
              : ""
          }
        />
      )}

      {opcaoModal.includes("Secao") && !opcaoModal.includes("Subsecao") && (
        <FormSecao
          ref={formSecaoRef}
          id={
            opcaoModal === "EditarSecao" &&
              entidadeInicial &&
              "id" in entidadeInicial
              ? entidadeInicial.id
              : undefined
          }
          nome={
            opcaoModal === "EditarSecao" &&
              entidadeInicial &&
              "nome" in entidadeInicial
              ? entidadeInicial.nome
              : ""
          }
          idCursoAtual={idCursoAtual}
        />
      )}

      {opcaoModal.includes("Subsecao") && (
        <FormSubSecao
          ref={formSubSecaoRef}
          id={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "id" in entidadeInicial
              ? entidadeInicial.id
              : undefined
          }
          nome={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "nome" in entidadeInicial
              ? entidadeInicial.nome
              : ""
          }
          tempo={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "tempo" in entidadeInicial &&
              entidadeInicial.tempo !== undefined
              ? Number(entidadeInicial.tempo)
              : undefined
          }
          url={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "url" in entidadeInicial
              ? entidadeInicial.url
              : ""
          }
          secaoId={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "secaoId" in entidadeInicial
              ? entidadeInicial.secaoId
              : undefined
          }
          tipo={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "tipo" in entidadeInicial
              ? entidadeInicial.tipo
              : "CONTEUDO"
          }
          formularioId={
            opcaoModal === "EditarSubsecao" &&
              entidadeInicial &&
              "formularioId" in entidadeInicial
              ? entidadeInicial.formularioId
              : null
          }
          idCursoAtual={idCursoAtual}
          secaoIdInicial={secaoIdInicial}
        />
      )}

      {opcaoModal.includes("Formulario") && (
        <FormFormulario
          ref={formFormularioRef}
          id={
            opcaoModal === "EditarFormulario" &&
              entidadeInicial &&
              "id" in entidadeInicial
              ? entidadeInicial.id
              : undefined
          }
          nome={
            opcaoModal === "EditarFormulario" &&
              entidadeInicial &&
              "nome" in entidadeInicial
              ? entidadeInicial.nome
              : ""
          }
          perguntas={
            opcaoModal === "EditarFormulario" &&
              entidadeInicial &&
              "perguntas" in entidadeInicial
              ? entidadeInicial.perguntas
              : []
          }
        />
      )}
      </div>

      {(opcaoModal.includes("Secao") || opcaoModal.includes("Subsecao") || opcaoModal.includes("Formulario")) && (
        <ConfirmarCancelar
          onConfirm={handleConfirmarModal}
          onCancel={fecharModal}
        />
      )}
    </div>
  );
}

export default ModalContent;
