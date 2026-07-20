'use client';

import { FaChevronRight } from "react-icons/fa";

function Hero() {
  return (
    <div className="flex flex-col gap-12 h-full justify-center px-6">

      <h1 className="max-w-2xl font-extrabold leading-snug text-slate-800 text-5xl">
        Aqui na Scalle priorizamos o seu aprendizado para você ter uma carreira
        de sucesso!
      </h1>

      <p className="max-w-xl text-xl leading-8 text-slate-600">
        Pensando nisso criamos o{" "}
        <span className="font-semibold text-sky-700">Learning</span> para que
        você possa ter acesso a todos os treinamentos e cursos gratuitos
        oferecidos aqui na empresa.
      </p>

      <button className="flex items-center gap-x-2 rounded-2xl cursor-pointer w-fit
        bg-sky-600 px-6 py-4 text-base font-semibold text-white shadow-lg
        transition hover:bg-sky-700">
        Confira os cursos
        <FaChevronRight className="text-gray-100 text-lg" />
      </button>

    </div>
  );
}

export default Hero;