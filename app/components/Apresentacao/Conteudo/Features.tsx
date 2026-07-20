import { GiGraduateCap } from "react-icons/gi";
import { PiTargetBold } from "react-icons/pi";
import FeatureItem from "./FeatureItem";

function Features() {
  return (
    <>
      <FeatureItem
        icon={<GiGraduateCap className="bg-emerald-100 rounded-2xl text-5xl p-2" />}
        titulo="Desenvolva sua carreira!"
        descricao="Acesse nossos cursos para aprimorar suas habilidades e alcançar seus objetivos profissionais."
      />

      <FeatureItem
        icon={<PiTargetBold className="bg-emerald-100 rounded-2xl text-5xl p-2" />}
        titulo="Cursos e treinamentos gratuitos"
        descricao="Tenha acesso a uma variedade de treinamentos gratuitos para impulsionar seu desenvolvimento profissional."
      />
    </>
  );
}

export default Features;