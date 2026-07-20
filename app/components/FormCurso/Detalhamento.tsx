interface DetalhamentoProps {
  nome_curso: string;
  setor_curso: string;
  tamanho_secoes: number;
  tamanho_subsecoes: number;
  curso_salvo: boolean;
  tempo_estimado: string;
}

function Detalhamento({
  nome_curso,
  setor_curso,
  tamanho_secoes,
  tamanho_subsecoes,
  curso_salvo,
  tempo_estimado
}: DetalhamentoProps) {
  const itens = [
    {
      label: "Nome",
      value: nome_curso || "-",
      truncate: true,
    },
    {
      label: "Setor",
      value: setor_curso || "-",
      truncate: true,
    },
    {
      label: "Seções",
      value: tamanho_secoes,
    },
    {
      label: "Subseções",
      value: tamanho_subsecoes,
    },
    {
      label: "Status",
      value: curso_salvo ? "Salvo" : "Pendente",
      badge: true,
    },
    {
      label: "Estimativa",
      value: tempo_estimado,
    },
  ];


  return (
    <div className=" flex flex-col h-full rounded-xl bg-white p-4 border border-slate-200">
      <p className="font-semibold text-slate-800">Resumo do curso</p>

      <div className="mt-4 space-y-3 text-sm flex flex-col justify-around h-full">
        {itens.map((item) => (
          <div key={item.label} className="flex justify-between flex-wrap">
            <span className="text-slate-500 text-sm">{item.label}</span>

            {item.badge ? (
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${curso_salvo
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-500"
                }`}>
                {item.value}
              </span>
            ) : (
              <span className={`font-medium text-sm text-slate-700 ${item.truncate ? "max-w-40 truncate text-right" : ""}`}>
                {item.value}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Detalhamento;