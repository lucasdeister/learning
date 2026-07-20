'use client'

type RadioOption<T extends string> = {
  id?: string;
  label: string;
  value: T;
  disabled?: boolean;
};

interface RadioButtonProps<T extends string> {
  name: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (selectedOption: T) => void;
  className?: string;
  optionClassName?: string;
}

function RadioButton<T extends string>({
  name,
  value,
  options,
  onChange,
  className = 'flex h-12 items-center gap-x-6',
  optionClassName = 'flex cursor-pointer items-center gap-x-2 font-medium text-gray-700',
}: RadioButtonProps<T>) {
  return (
    <div className={className}>
      {options.map((option) => (
        <label
          key={option.value}
          className={`${optionClassName} ${option.disabled ? 'cursor-not-allowed opacity-60' : ''}`}
        >
          <input
            id={option.id}
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
            className="h-4 w-4 accent-blue-600"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

export default RadioButton;
