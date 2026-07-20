
interface LoadingProps {
  isLoading?: boolean;
  texto?: string;
}

function Loading({ texto, isLoading }: LoadingProps) {

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 bg-black opacity-50 flex items-center justify-center z-50">
          <div className=" rounded-lg shadow-lg flex items-center gap-3">
            <div className="w-14 h-14 border-8 border-blue-500 border-r-transparent rounded-full animate-spin"></div>
            <span className="text-blue-700 font-medium text-2xl">{!texto ? 'Carregando...' : texto}...</span>
          </div>
        </div>
      )}
    </>
  );
}


export default Loading;