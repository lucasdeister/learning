interface TextAreaProps {
    id: string;
    name: string;
    value: string;
    metodo: (valor: string) => void;
    disabled?: boolean;
}


function TextArea({ id, name, metodo, value, disabled }: TextAreaProps) {

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        metodo(e.target.value);
    };

    return (
        <textarea
            className={`min-h-48 h-full w-full resize-none rounded border border-gray-300 p-3 shadow-sm
        focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500
        transition ${disabled ? 'bg-gray-200' : 'bg-white'}`}
            id={id}
            name={name}
            tabIndex={2}
            onChange={handleChange}
            placeholder={!disabled ? `Informe a descrição` : ''}
            disabled={disabled}
            value={value}
        />
    )
}


export default TextArea;