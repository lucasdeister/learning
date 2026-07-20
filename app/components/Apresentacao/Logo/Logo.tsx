import Image from "next/image";

function Logo() {
  return (
    <section className="flex justify-center w-full pt-20">
      <Image
        className="object-cover"
        src="/img/logo_sistema.png"
        alt="Logo"
        width={324}
        height={305}
        priority
      />
    </section>
  );
}

export default Logo;