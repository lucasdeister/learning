import ISecao from "./ISecao";

interface ICurso {
    id?: number | undefined;
    nome: string;
    descricao: string;
    setor: string;
    url_img: string;
    ativo?: boolean;
    createdAt?: string;
    updatedAt?: string;
    statusUsuarioCurso?: 'EM_ANDAMENTO' | 'CONCLUIDO' | null;

    secoes?: ISecao[];
}

export default ICurso;
