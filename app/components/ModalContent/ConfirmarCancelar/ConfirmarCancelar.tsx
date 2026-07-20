import Botao from "../../Botao/Botao";

interface ConfirmarCancelarProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmarCancelar({ onConfirm, onCancel }: ConfirmarCancelarProps) {

  return (
    <div className="flex justify-end gap-x-3 border-t border-gray-200 bg-white px-6 py-4">
      <Botao
        tipo="button"
        texto="confirmar"
        style="btn"
        onClick={onConfirm}
      />
      <Botao
        tipo="button"
        texto="cancelar"
        style="btn_voltar"
        onClick={onCancel}
      />
    </div>
  );
}
