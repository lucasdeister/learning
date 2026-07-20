type Props = {
  icon: React.ReactNode;
  titulo: string;
  descricao: string;
};

function FeatureItem({ icon, titulo, descricao }: Props) {
  return (
    <div>
      <div className="flex justify-start gap-x-2">
        {icon}
        <h1 className="flex items-center text-2xl font-extrabold text-slate-800">
          {titulo}
        </h1>
      </div>

      <p className="mt-4 max-w-xl text-xl leading-8 text-slate-600 p-2">
        {descricao}
      </p>
    </div>
  );
}

export default FeatureItem;