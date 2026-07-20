import ISubSecao from "./ISubSecao";

interface ISecao {
    id?: number | undefined;
    nome: string;
    ordem: number | undefined;
    id_curso: number;

    subsecoes?: ISubSecao[];
}

export default ISecao;