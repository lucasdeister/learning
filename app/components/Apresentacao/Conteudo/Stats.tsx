import StatsCard from "./StatsCard";

function Stats() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-x-6 sm:grid-cols-3">
      <StatsCard numero="100%" descricao="Cursos gratuitos" />
      <StatsCard numero="+85" descricao="Treinamentos internos" />
      <StatsCard numero="+50" descricao="Treinamentos externos" />
    </div>
  );
}

export default Stats;