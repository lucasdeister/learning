'use client';

import { useParams } from 'next/navigation';
import TelaCursoDetalhe from '../../components/TelaCursoDetalhe/TelaCursoDetalhe';

function CursoDetalhe() {
  const params = useParams();

  const idCurso = Number(params.id);

  return (
    <div className="flex flex-col">
      <TelaCursoDetalhe idCurso={idCurso} />
    </div>
  );
}

export default CursoDetalhe;