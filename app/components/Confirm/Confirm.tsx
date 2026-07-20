'use client';

import {
    confirmable,
    createConfirmation,
    type ConfirmDialogProps,
} from 'react-confirm';

const MyDialog = ({
    show,
    proceed,
    message,
}: ConfirmDialogProps<{ message: string }, boolean>) => {
    if (!show) return null;

    return (
        <div className="flex justify-center fixed inset-0 z-50 bg-black/50">
            <div className="bg-white rounded-lg shadow-lg h-[20%] w-[30%] relative top-6">
                <p className="text-gray-800 text-lg relative top-6 left-6">{message}</p>
                <div className="flex justify-end gap-3 absolute bottom-4 right-4">
                    <button
                        className="btn w-28"
                        onClick={() => proceed(true)}>Sim
                    </button>
                    <button
                        className="btn_voltar w-28"
                        onClick={() => proceed(false)}>Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};

export const confirm = createConfirmation(confirmable(MyDialog));
