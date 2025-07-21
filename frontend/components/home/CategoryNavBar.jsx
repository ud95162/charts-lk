import React, { useEffect, useState, useRef } from "react";
import {useRouter, usePathname} from "next/navigation";

export default function CategoryNavBar() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageCount, setPageCount] = useState(1);
    const [currentPage, setCurrentPage] = useState(0);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    const scrollRef = useRef(null);

    const router = useRouter();
    const pathname = usePathname();
    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch(`${baseUrl}/api/categories/all`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                const data = await response.json();
                if (response.ok) {
                    setCategories(data.data);
                } else {
                    setCategories([]);
                }
            } catch (error) {
                setCategories([]);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, [baseUrl]);

    // Calculate page count and current page
    useEffect(() => {
        const updatePages = () => {
            const el = scrollRef.current;
            if (!el) return;
            const visible = el.offsetWidth;
            const total = el.scrollWidth;
            const pages = Math.ceil(total / visible);
            setPageCount(pages);
            setCurrentPage(Math.round(el.scrollLeft / visible));
        };
        updatePages();
        window.addEventListener('resize', updatePages);
        return () => window.removeEventListener('resize', updatePages);
    }, [categories]);

    // Update current page on scroll
    const handleScroll = () => {
        const el = scrollRef.current;
        if (!el) return;
        const visible = el.offsetWidth;
        setCurrentPage(Math.round(el.scrollLeft / visible));
    };

    // Scroll left/right by container width
    const scrollByPage = (dir) => {
        const el = scrollRef.current;
        if (!el) return;
        const visible = el.offsetWidth;
        el.scrollTo({
            left: el.scrollLeft + dir * visible,
            behavior: 'smooth',
        });
    };

    // Scroll to page when dot is clicked
    const scrollToPage = (page) => {
        const el = scrollRef.current;
        if (!el) return;
        const visible = el.offsetWidth;
        el.scrollTo({
            left: page * visible,
            behavior: 'smooth',
        });
    };

    if (loading) {
        return <div className="text-gray-400 px-4 py-2">Loading categories...</div>;
    }

    return (
        <div className="relative w-full ">
            {/* Category bar with hidden scrollbar */}
            <div className="flex items-center">
                <div
                    ref={scrollRef}
                    className="w-full overflow-x-auto scrollbar-hide bg-[#ffffff]"
                    style={{ scrollBehavior: 'smooth', WebkitOverflowScrolling: 'touch' }}
                    onScroll={handleScroll}
                >
                    <div className="flex gap-4 min-w-max py-1 px-0">
                        {categories.map((cat) => {
                            // Determine if this category is active
                            const isActive = pathname === `/category/${cat.slug}`;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => {
                                        router.push(`/category/${cat.slug}`);
                                    }}
                                    className={`${isActive ? 'bg-[#E41A5F]' : 'bg-[#D3D3D3]'} text-white rounded-[8px] px-3 py-1 text-base font-medium whitespace-nowrap focus:outline-none cursor-pointer hover:bg-[#E41A5F] transition-colors duration-150 `}
                                >
                                    {cat.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

            </div>
            {/* Dots and left arrow */}
            {pageCount > 1 && (
                <div className="flex items-center justify-center mt-2 gap-2 w-full">

                    <div className="flex items-left justify-start w-full">
                        {/* Dots */}
                        {Array.from({ length: pageCount }).map((_, idx) => (
                            <span
                                key={idx}
                                className={`inline-block cursor-pointer rounded-full mx-1 ${idx === currentPage ? 'bg-[#E91E63] w-4 h-2' : 'bg-[#D3D3D3] w-2 h-2'}`}
                                style={{ transition: 'all 0.2s' }}
                            />
                        ))}
                    </div>

                    <div className="flex items-right justify-end mt-2 gap-2 w-full">
                        {/* Left arrow */}

                        <button
                            className="w-6 h-6 flex items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-100 shadow"
                            onClick={() => scrollByPage(-1)}
                            aria-label="Scroll left"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                        </button>
                        {/* Right arrow */}
                        {pageCount > 1 && (
                            <button
                                className="ml-2 w-6 h-6 flex items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-gray-100 shadow"
                                onClick={() => scrollByPage(1)}
                                aria-label="Scroll right"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E91E63" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            </button>
                        )}
                    </div>



                </div>
            )}
            {/* Hide scrollbar CSS */}
            <style jsx global>{`
                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}