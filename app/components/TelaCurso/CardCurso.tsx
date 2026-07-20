import Image from "next/image";
import { useRouter } from "next/navigation";
import { adicionarVersaoImagem } from "@/app/lib/image";

type CardCursoProps = {
    id?: number;
    titulo: string;
    tempo: string;
    imagem?: string;
    imagemAtualizadaEm?: string;
    setor: string;
};

export default function CardCurso({
    id,
    titulo,
    tempo,
    imagem,
    imagemAtualizadaEm,
    setor
}: CardCursoProps) {

    const router = useRouter();
    const imagemCurso = adicionarVersaoImagem(
        imagem?.trim() || "/img/logo_sistema.png",
        imagemAtualizadaEm
    );

    function handleAcessarCurso() {
        router.push(`/curso-detalhe/${id}`);
    }

    return (
        <div
            className="border border-gray-300 transition duration-200 hover:shadow-lg bg-white rounded mt-3"
            onClick={handleAcessarCurso}
        >
            <div className="grid h-full grid-rows-[190px_auto_1fr] cursor-pointer gap-y-1">
                <div className="relative flex items-center justify-center overflow-hidden border-b border-gray-300">
                    <Image
                        src={imagemCurso}
                        alt={`Imagem do curso ${titulo}`}
                        width={600}
                        height={400}
                        className="object-contain rounded"
                    />
                </div>

                <div className="flex w-full flex-col gap-y-6 px-4 py-4 text-gray-600">
                    <span className="truncate text-lg text-gray-700 w-full">
                        {titulo}
                    </span>

                    <div className="flex w-full justify-end gap-x-2">
                        <span className="whitespace-nowrap text-sm bg-blue-200 flex justify-center p-2 rounded w-fit">
                            {setor}
                        </span>

                        <span className="whitespace-nowrap text-sm bg-green-200 flex justify-center p-2 rounded w-fit">
                            {tempo}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
