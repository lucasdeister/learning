import Botao from "../Botao/Botao";

interface Step {
    id: 'curso' | 'secao' | 'subsecao';
    numero: number;
    titulo: string;
    descricao: string;
    concluido: boolean;
    bloqueado: boolean;
}

interface TabWizardProps {
    steps: Step[];
    aba: Step['id'];
    handleSelecionarAba: (aba: Step['id']) => void;
}

function TabWizard({ steps, aba, handleSelecionarAba }: TabWizardProps) {
    return (
        <div className="mt-4 rounded-xl bg-white shadow-sm mx-6 border border-slate-200">
            <div className="grid grid-cols-1 gap-x-3 p-4 md:grid-cols-3">
                {steps.map((step) => {
                    const active = aba === step.id;

                    return (
                        <Botao
                            key={step.id}
                            tipo="button"
                            disabled={step.bloqueado}
                            onClick={() => handleSelecionarAba(step.id)}
                            texto=""
                            style={`flex items-center gap-3 rounded-xl border p-2 text-left transition-all w-full
                                ${active
                                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                                    : 'border-slate-200 bg-white'}
                                ${step.bloqueado
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'hover:border-blue-400 hover:bg-blue-50/60'}
                                    `}
                        >
                            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold
                                ${step.concluido
                                    ? 'bg-green-600 text-white'
                                    : active
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-100 text-slate-600'}`}>
                                {step.concluido ? '✓' : step.numero}
                            </div>

                            <div className="min-w-0">
                                <p className={`font-semibold ${active ? 'text-blue-700' : 'text-slate-600'}`}>
                                    {step.titulo}
                                </p>

                                <p className="text-sm text-slate-500">
                                    {step.descricao}
                                    {step.bloqueado && (
                                        <span className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                                            Bloqueado
                                        </span>
                                    )}
                                </p>
                            </div>
                        </Botao>
                    );
                })}
            </div>
        </div>
    );
}

export default TabWizard;