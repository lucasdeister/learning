interface IFormularioAlternativa {
    id?: number;
    texto: string;
    ordem: number;
    perguntaId?: number;
}

interface IFormularioPergunta {
    id?: number;
    texto: string;
    ordem: number;
    resposta: string;
    formularioId?: number;
    alternativas: IFormularioAlternativa[];
}

interface IFormulario {
    id?: number;
    nome: string;
    createdAt?: string;
    updatedAt?: string;
    perguntas: IFormularioPergunta[];
}

export type { IFormularioAlternativa, IFormularioPergunta };
export default IFormulario;
