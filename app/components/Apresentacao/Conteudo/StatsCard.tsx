type Props = {
  numero: string;
  descricao: string;
};

function StatsCard({ numero, descricao }: Props) {
  return (
    <div className="rounded-2xl bg-white/80 p-4 shadow-md backdrop-blur-sm flex flex-col gap-y-2 border border-transparent hover:border-gray-200
         transition-all duration-300 hover:shadow-lg">
      <h3 className="text-2xl font-bold text-slate-800">{numero}</h3>
      <p className="text-sm text-slate-600">{descricao}</p>
    </div>
  );
}

export default StatsCard;