'use client';

import { useParams } from 'next/navigation';
import TelaCursoAula from '@/app/components/TelaCursoAula/TelaCursoAula';

export default function CursoAula() {
    const params = useParams();
    const idCurso = Number(params.id);

    return <TelaCursoAula idCurso={idCurso} />;
}
