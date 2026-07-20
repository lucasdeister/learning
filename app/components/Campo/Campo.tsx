interface CampoProps {
    id?: string;
    name: string
    tipo: string;
    value: string;
    metodo?(valor: string): void;
    obrigatorio?: boolean;
    disabled?: boolean;
    autoComplete?: string;
}

function Campo({ name, tipo, value, metodo, obrigatorio = true, disabled, id, autoComplete }: CampoProps) {

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if(metodo){
            metodo(e.target.value);
        }
    };

    return (
        <div className="relative">
            <input
                id={id}
                className={`h-12 w-full border border-gray-300 ${disabled ? 'bg-gray-200' : 'bg-white'}
                 rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition px-3 appearance-none`}
                type={tipo}
                name={name}
                value={value}
                disabled={disabled}
                onChange={handleChange}
                autoComplete={autoComplete}
                required={obrigatorio}
            />
        </div>
    )
};

export default Campo;