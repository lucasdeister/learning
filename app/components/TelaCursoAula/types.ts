import ISubSecao from "@/app/Interface/ISubSecao";

export type AulaSelecionada = ISubSecao & {
    secaoNome: string;
    secaoOrdem: number | undefined;
};
