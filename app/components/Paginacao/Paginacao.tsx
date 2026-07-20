interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const MAX_VISIBLE_PAGES = 10;

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const generatePages = () => {
    const pages = [];

    if (totalPages <= MAX_VISIBLE_PAGES) {
      // Se total de páginas for menor ou igual ao limite, exibe todas
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const leftSide = Math.max(currentPage - 2, 2);
      const rightSide = Math.min(currentPage + 2, totalPages - 1);

      pages.push(1); // primeira página

      if (leftSide > 2) pages.push('prev-dots');

      for (let i = leftSide; i <= rightSide; i++) {
        pages.push(i);
      }

      if (rightSide < totalPages - 1) pages.push('next-dots');

      pages.push(totalPages); // última página
    }

    return pages;
  };

  const handleDotsClick = (type: string) => {
    if (type === 'prev-dots') {
      const newPage = Math.max(currentPage - MAX_VISIBLE_PAGES, 1);
      onPageChange(newPage);
    } else if (type === 'next-dots') {
      const newPage = Math.min(currentPage + MAX_VISIBLE_PAGES, totalPages);
      onPageChange(newPage);
    }
  };

  const pages = generatePages();

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`border rounded disabled:opacity-50 flex items-center justify-center
        text-white ${currentPage !== 1 ? 'cursor-pointer hover:bg-blue-600 focus:ring-4' : ''} w-20 h-10 bg-blue-500 
        focus:outline-none focus:ring-blue-300 font-medium text-sm`}>
        Anterior
      </button>

      {pages.map((page, index) => {
        const key = typeof page === 'number' ? `page-${page}` : `dots-${index}`;
        if (page === 'prev-dots' || page === 'next-dots') {
          return (
            <button
              key={key}
              onClick={() => handleDotsClick(page)}
              className="w-10 h-10 flex items-center justify-center font-medium text-white bg-gray-300 rounded cursor-pointer hover:bg-gray-400">
              ...
            </button>
          );
        }

        const isActive = page === currentPage;

        return (
          <button
            key={page}
            onClick={() => onPageChange(Number(page))}
            disabled={isActive}
            className={`border rounded w-10 h-10 text-sm font-medium flex items-center justify-center
              ${isActive ? 'bg-blue-600 text-white' : 'cursor-pointer bg-blue-400 text-white hover:bg-blue-500'}`}>
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`border rounded disabled:opacity-50 flex items-center justify-center
        text-white ${currentPage !== totalPages ? 'cursor-pointer hover:bg-blue-600 focus:ring-4' : ''} w-20 h-10 bg-blue-500
        focus:outline-none focus:ring-blue-300 font-medium text-sm`}>
        Próximo
      </button>
    </div>
  );
}
