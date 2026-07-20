import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  direction: string;
};

function PessoaImagem({ src, alt, width, height, direction }: Props) {
  return (
    <div className={`flex p-3 ${direction}`}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="w-full max-w-96 rounded-xl h-auto"
      />
    </div>
  );
}

export default PessoaImagem;