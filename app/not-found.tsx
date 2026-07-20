export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold text-red-500">
        404 - Página não encontrada
      </h1>

      <p className="mt-4 text-gray-500">
        Essa página não existe ou foi removida.
      </p>

      <a href="/" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        Voltar para o início
      </a>
    </div>
  );
}
