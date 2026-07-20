interface LabelProps {
    cor_texto?: string;
    nome_campo: string;
    tipo_checkbox?: boolean;
    checkboxAtivo?: boolean;
    handleCheckbox?(checkboxAtivo: boolean): void;
    htmlFor?: string;
    disabled?: boolean;
}

function Label({ nome_campo, tipo_checkbox = false, checkboxAtivo, handleCheckbox, cor_texto='text-gray-700', htmlFor, disabled}: LabelProps) {

    const handleClick = () => {
        if (!disabled && handleCheckbox) {
            handleCheckbox(!checkboxAtivo);
        }
    }
    return (
        <>
            <label
                className={`text-lg font-medium ${cor_texto} ${tipo_checkbox && !disabled ? 'cursor-pointer' : ''}
                          ${disabled ? 'opacity-50 cursor-default' : ''} `}
                htmlFor={htmlFor}
                onClick={handleClick}>{nome_campo}
            </label>
        </>
    )
}


export default Label;    