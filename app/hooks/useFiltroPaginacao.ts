import { useState, useMemo, useEffect } from "react";

export function useFiltroPaginacao<T>(
    items: T[],
    filterFn: (item: T, termo: string) => boolean,
) {
    const [pesquisa, setPesquisa] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 10;

    // 🔹 Sempre que pesquisar, volta para a primeira página
    useEffect(() => {
        setCurrentPage(1);
    }, [pesquisa]);

    const filteredItems = useMemo(() => {
        if (!pesquisa) return items;

        const termo = pesquisa.toLowerCase();
        return items.filter((item) => filterFn(item, termo));
    }, [items, pesquisa]);

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);

    const paginatedItems = useMemo(() => {
        return filteredItems.slice(
            (currentPage - 1) * itemsPerPage,
            currentPage * itemsPerPage
        );
    }, [filteredItems, currentPage, itemsPerPage]);

    return {
        pesquisa,
        setPesquisa,
        currentPage,
        setCurrentPage,
        totalPages,
        filteredItems,
        paginatedItems,
    };
}
