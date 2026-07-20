'use client';

type CardProgressoProps = {
    totalAulas: number;
    aulasConcluidas: number;
};

export default function CardProgresso({
    totalAulas,
    aulasConcluidas,
}: CardProgressoProps) {
    const percentualCalculado = totalAulas > 0
        ? Math.round((aulasConcluidas / totalAulas) * 100)
        : 0;
    const percentualProgresso = Math.min(100, Math.max(0, percentualCalculado));

    return (
        <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-3 h-full flex flex-col justify-around">
            <h3 className="text-xl font-semibold text-gray-700">Seu progresso</h3>
            <div
                className="w-full bg-gray-200 rounded-full h-4 overflow-hidden"
                role="progressbar"
                aria-valuenow={percentualProgresso}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentualProgresso}%` }}
                />
            </div>
            <span className="block text-lg text-gray-500">
                {percentualProgresso}% concluído
            </span>
            <span className="block text-sm text-gray-400">
                {aulasConcluidas} / {totalAulas} aulas
            </span>
        </section>
    );
}
