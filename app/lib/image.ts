export function adicionarVersaoImagem(src: string, versao?: string | Date | null) {
  const imagem = src.trim();

  if (!imagem || !versao) return imagem;

  const separador = imagem.includes('?') ? '&' : '?';

  return `${imagem}${separador}v=${encodeURIComponent(String(versao))}`;
}
