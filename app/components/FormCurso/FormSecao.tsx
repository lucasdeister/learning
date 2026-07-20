import Label from "../Label/Label";
import Campo from "../Campo/Campo";
import { forwardRef, useState, useImperativeHandle, useEffect } from "react";
import { useLearningContext } from "@/app/context/LearningContext";
import { useQueryClient } from "@tanstack/react-query";

export interface FormSecaoRef {
  submitForm: () => Promise<boolean>;
}

interface FormSecaoProps {
  idCursoAtual?: number | null;

  id?: number;
  nome?: string;
}

type SecaoPayload = {
  nome: string;
  id_curso: number;
};

const FormSecao = forwardRef<FormSecaoRef, FormSecaoProps>(
  ({ id, nome = "", idCursoAtual }, ref) => {
    const [nomeSecao, setNomeSecao] = useState("");

    const {
      criarEntidade,
      editarEntidade,
      notify,
      subModal,
    } = useLearningContext();

    const queryClient = useQueryClient();

    useEffect(() => {
      setNomeSecao(nome);
    }, [nome]);

    const handleSalvarSecao = async (): Promise<boolean> => {
      
      if (!nomeSecao.trim()) {
        notify("Erro", "Informe o nome da seção.");
        return false;
      }

      if (!idCursoAtual) {
        notify("Erro", "Curso não identificado.");
        return false;
      }

      const objSecao: SecaoPayload = {
        nome: nomeSecao.trim(),
        id_curso: Number(idCursoAtual),
      };

      try {
        if (subModal === "CriarSecao") {
          await criarEntidade<SecaoPayload>("Secao", objSecao);
        } else if (subModal === "EditarSecao") {
          if (!id) {
            notify("Erro", "Seção não identificada para edição.");
            return false;
          }

          await editarEntidade<SecaoPayload>(
            "Secao",
            id,
            objSecao
          );
        }

        await queryClient.invalidateQueries({
          queryKey: ["secao", idCursoAtual],
        });

        return true;
      } catch (error) {
        console.error(error);
        notify("Erro", "Erro ao salvar seção.");
        return false;
      }
    };

    useImperativeHandle(ref, () => ({
      submitForm: handleSalvarSecao,
    }));

    return (
      <form className="flex flex-col h-fit w-full bg-white">
        <div className="container_campo">
          <Label nome_campo="Nome da seção" htmlFor="nome_secao" />

          <Campo
            tipo="text"
            id="nome_secao"
            name="nome_secao"
            value={nomeSecao}
            metodo={(v) => setNomeSecao(String(v))}
          />
        </div>
      </form>
    );
  }
);

FormSecao.displayName = "FormSecao";

export default FormSecao;