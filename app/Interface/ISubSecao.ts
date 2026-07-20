interface ISubSecao {
    id?: number | undefined;
    nome: string;
    ordem: number;
    url: string;
    tempo: string | number;
    secaoId: number;
    tipo?: 'CONTEUDO' | 'FORMULARIO';
    formularioId?: number | null;
    concluidoUsuario?: boolean;
}

export default ISubSecao;
