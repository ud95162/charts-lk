"use client"
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation"; // ✅ For App Router (app/ folder)

function SearchBar({mobile = false}) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const wrapperRef = useRef(null);
    const hasFocused = useRef(false);
    const router = useRouter();

    const fetchCategories = async (query = "") => {
        try {
            const response = await fetch(`${baseUrl}/api/categories/all?search=${query}`);
            const data = await response.json();
            if (response.ok) {
                setCategories(data.data);
                setShowDropdown(true);
            } else {
                console.error("Failed to fetch categories");
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    };

    useEffect(() => {
        if (!hasFocused.current) return;

        const delayDebounce = setTimeout(() => {
            fetchCategories(search.trim());
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [search]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowDropdown(false);
                setSearch("");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleFocus = () => {
        hasFocused.current = true;
        if (search.trim() === "") {
            fetchCategories(""); // fetch all
        }
    };

    return (
        <div
            ref={wrapperRef}
            className={`relative  flex justify-end border-1 ${mobile ? "border-white w-full" : "border-black w-[280px]"} rounded-[20px]`}
        >
            <input
                type="text"
                value={search}
                onFocus={handleFocus}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Reports..."
                className={`w-full px-4 py-2 text-sm focus:outline-none roboto-font font-regular text-[14px] ${mobile ? "text-[#B3B3B3]" : "text-[#6E6E6E]"}`}
            />

            {showDropdown && categories.length > 0 && (
                <ul className="absolute mt-10 w-full bg-white border border-gray-300 rounded-md shadow z-10">
                    {categories.map((category, index) => (
                        <li
                            key={index}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm capitalize"
                            onClick={() => {
                                router.push(`/category/${category.slug}`);
                                setSearch(category.name);
                                setShowDropdown(false);
                            }}
                        >
                            {category.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default SearchBar;
