'use client'

import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

interface BotaoProps {
  texto: React.ReactNode;
  tipo: 'button' | 'submit' | 'reset';
  style: string;
  url?: string;
  onClick?: () => void;
  children?: ReactNode;
  disabled?: boolean;
}

function Botao({ texto, tipo, style, url, onClick, children, disabled }: BotaoProps) {

  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (url) {
      router.push(url);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <button
      disabled={disabled}
      type={tipo}
      className={style}
      onClick={handleClick}
    >{children || texto}
    </button>
  )
}


export default Botao;