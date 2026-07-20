import Hero from "./Hero";
import PessoaImagem from "./PessoaImagem";
import Features from "./Features";
import Stats from "./Stats";

function Conteudo() {

  return (
    <section className="grid grid-cols-2 gap-y-24 gap-x-6 items-center">

      <Hero />

      <PessoaImagem
        src="/img/p1.png"
        alt="Pessoa feliz"
        width={400}
        height={600}
        direction="justify-center"
      />

      <PessoaImagem
        src="/img/p2.png"
        alt="Pessoa feliz"
        width={400}
        height={444}
        direction="justify-start"
      />

      <div className="flex flex-col h-full gap-3 items-center justify-center">
        <Features />
        <Stats />
      </div>
      <div className="mt-10"></div>
    </section>
  );
}

export default Conteudo;