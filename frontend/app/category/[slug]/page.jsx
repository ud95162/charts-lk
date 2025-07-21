"use client";
import React, {use, useEffect, useState} from 'react';
import TickerCarousel from "@/components/home/TickerCarousel";
import Image from "next/image";
import ChartCard from "@/components/ChartCard";

function CategoryPage({ params }) {
    const { slug } = use(params);
    const [category, setCategory] = useState();
    const [charts, setCharts] = useState();

    const [loadingCategory, setLoadingCategory] = useState(true);
    const [loadingCharts, setLoadingCharts] = useState(true);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    const fetchCategory = async () => {
        console.log("Fetching category...");
        setLoadingCategory(true);
        try {
            const url = `${baseUrl}/api/categories/slug/${slug}`;
            console.log("Request URL:", url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
            });

            console.log("Raw response:", response);

            const data = await response.json();
            console.log("Parsed response data:", data);

            if (response.ok) {
                console.log("Category fetch successful");
                setCategory(data);
            } else {
                console.error("Failed to fetch category. Status:", response.status);
            }
        } catch (error) {
            console.error("Error fetching category:", error);
        } finally {
            setLoadingCategory(false);
            console.log("Category loading state set to false");
        }
    };

    const fetchCharts = async () => {
        console.log("Fetching charts...");
        setLoadingCharts(true);
        try {
            if (typeof category?.id === 'undefined' || category?.id === null) {
                console.warn("Category ID is missing. Cannot fetch charts.");
                setLoadingCharts(false);
                return;
            }

            const url = `${baseUrl}/api/categories/${category.id}/charts?page=1&limit=20`;
            console.log("Request URL:", url);

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true',
                },
            });
            console.log("Raw response:", response);

            const json = await response.json();
            console.log("Parsed response JSON:", json);

            const data = json.data;
            if (response.ok) {
                console.log("Charts fetch successful. Number of charts:", data.length);
                setCharts(data);
            } else {
                console.error("Failed to fetch charts. Status:", response.status);
            }
        } catch (error) {
            console.error("Error fetching charts:", error);
        } finally {
            setLoadingCharts(false);
            console.log("Charts loading state set to false");
        }
    };


    useEffect(() => {
        fetchCategory();
    }, []);

    useEffect(() => {
        if (typeof category?.id === "number") {
            fetchCharts();
        }
    }, [category]);

    if (loadingCategory || loadingCharts ) {
        return (
                <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[32px]">
                    <div className="flex justify-center items-center min-h-[50vh]">
                        <div
                            className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-secondary)]"></div>
                    </div>
                </div>
        );
    }

    return (
        <div>
            {/* Fixed bottom ticker */}
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                zIndex: 1000,
            }}>
                <TickerCarousel />
            </div>

            <div className="mx-[16px] md:mx-[45px] py-[85px] pb-[100px]"> {/* extra bottom
             padding to avoid overlap */}
                <div className="flex flex-row gap-[12px] md:gap-[24px] justify-start items-center">
                    <div className="hidden md:flex items-center justify-center w-[36px] h-[36px]">
                        <Image
                            src={'/filter.png'}
                            alt={'filter'}
                            width={26}
                            height={29}
                        />
                    </div>
                    <div className="flex md:hidden items-center justify-center w-[24px] h-[24px]">
                        <Image
                            src={'/filter.png'}
                            alt={'filter'}
                            width={17}
                            height={19}
                        />
                    </div>

                    {loadingCategory ? (
                        <div/>
                    ) : (
                        <div className="poppins-font capitalize font-medium text-[14px] md:text-[24px] text-[var(--footer-bottom-background)]">
                            {category?.name}
                        </div>
                    )}
                </div>

                <div className="mt-[24px]">
                    {loadingCharts ? (
                        <div className="mt-6 text-gray-500 text-sm">Loading charts...</div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            {charts.length === 0 ? (
                                <div className="text-center text-gray-500 text-sm md:text-base lg:text-lg col-span-full min-h-[200px] flex items-center justify-center px-4">
                                    No charts available in this category.
                                </div>
                            ) : (
                                charts.map((chart, index) => (
                                    <ChartCard chart={chart} key={index} />
                                ))
                            )}
                        </div>
                    )}
                </div>


            </div>
        </div>
    );
}

export default CategoryPage;
