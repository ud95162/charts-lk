"use client"
import TickerCarousel from "@/components/home/TickerCarousel";
import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import SearchBar from "@/components/home/SearchBar";
import Image from "next/image";
import ChartCard from "@/components/ChartCard";
import { useRouter } from "next/navigation";

// Memoized components to prevent unnecessary re-renders
const LatestTopicCard = React.memo(({ chart, onChartSelect }) => {
    const handleClick = useCallback(() => {
        onChartSelect(chart);
    }, [chart, onChartSelect]);

    return (
        <div className="p-[12px] bg-[#F9F9F9] w-full md:w-[435px] h-fit md:h-[122px] rounded-[8px] hover:bg-white hover:shadow-xl transition duration-200">
            <div className="flex flex-row justify-between items-center">
                <div className="capitalize poppins-font font-medium text-[12px] md:text-[16px] text-[var(--color-secondary)] break-words">
                    {chart.category}
                </div>
                <Image
                    src="/arrow-green.png"
                    alt="see more"
                    width={16}
                    height={12}
                    className="cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={handleClick}
                />
            </div>
            <div className="lato-font font-regular text-[12px] md:text-[16px] mt-3 leading-[24px] md:leading-[26px]">
                {chart.title}
            </div>
        </div>
    );
});

LatestTopicCard.displayName = 'LatestTopicCard';

const LoadingSpinner = () => (
    <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-secondary)]"></div>
    </div>
);

const NavigationButton = React.memo(({ onClick, direction, ariaLabel }) => (
    <button
        onClick={onClick}
        className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-[#C0C0C0] flex items-center justify-center hover:border-[var(--color-secondary)] transition-colors duration-200 cursor-pointer"
        aria-label={ariaLabel}
    >
        <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-[#C0C0C0] hover:text-[var(--color-secondary)]"
        >
            <polyline points={direction === 'prev' ? "15,18 9,12 15,6" : "9,18 15,12 9,6"}></polyline>
        </svg>
    </button>
));

NavigationButton.displayName = 'NavigationButton';

const SectionHeader = React.memo(({ icon, title, iconSize = { md: 36, sm: 24 } }) => (
    <div className="flex flex-row w-fit gap-[12px] md:gap-[24px] items-center mb-6">
        <Image
            src={icon}
            alt={title}
            width={iconSize.md}
            height={iconSize.md}
            className="hidden md:block"
        />
        <Image
            src={icon}
            alt={title}
            width={iconSize.sm}
            height={iconSize.sm}
            className="block md:hidden"
        />
        <div className="poppins-font font-medium text-[14px] md:text-[24px] text-[var(--footer-bottom-background)]">
            {title}
        </div>
    </div>
));

SectionHeader.displayName = 'SectionHeader';

export default function Home() {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
    const [latestCharts, setLatestCharts] = useState([]);
    const [charts, setCharts] = useState([]);
    const [recentCharts, setRecentCharts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentChartIndex, setCurrentChartIndex] = useState(0);
    const router = useRouter();

    const chartDisplayRef = useRef(null);

    // Memoized API calls
    const fetchLatestChart = useCallback(async () => {
        try {
            const response = await fetch(`${baseUrl}/api/charts/encrypted?page=1&limit=10`);
            if (!response.ok) {
                throw new Error('Failed to fetch latest chart');
            }
            const data = await response.json();
            const chartsData = data.data;

            setCharts(chartsData);
            setLatestCharts(chartsData.slice(0, 4));
        } catch (error) {
            console.error("Error fetching charts:", error);
        } finally {
            setLoading(false);
        }
    }, [baseUrl]);

    const fetchRecentCharts = useCallback(async () => {
        try {
            const response = await fetch(`${baseUrl}/api/latest-from-each`);
            if (!response.ok) {
                throw new Error('Failed to fetch recent charts');
            }
            const data = await response.json();
            setRecentCharts(data);
        } catch (error) {
            console.error("Error fetching recent charts:", error);
        }
    }, [baseUrl]);

    // Memoized event handlers
    const handlePrevChart = useCallback(() => {
        setCurrentChartIndex(prev => prev === 0 ? latestCharts.length - 1 : prev - 1);
    }, [latestCharts.length]);

    const handleNextChart = useCallback(() => {
        setCurrentChartIndex(prev => prev === latestCharts.length - 1 ? 0 : prev + 1);
    }, [latestCharts.length]);

    const handleDotClick = useCallback((index) => {
        setCurrentChartIndex(index);
    }, []);

    const handleChartSelect = useCallback((selectedChart) => {
        const chartIndex = latestCharts.findIndex(chart => chart.id === selectedChart.id);
        if (chartIndex !== -1) {
            setCurrentChartIndex(chartIndex);
            setTimeout(() => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }, 100);
        }
    }, [latestCharts]);

    // Memoized values (must be defined before being used)
    const currentChart = useMemo(() => latestCharts[currentChartIndex], [latestCharts, currentChartIndex]);

    const handleReadMore = useCallback(() => {
        if (currentChart?.id) {
            router.push(`/chart/${currentChart.id}`);
        }
    }, [router, currentChart?.id]);

    const filteredLatestCharts = useMemo(() =>
            latestCharts.filter((_, index) => index !== currentChartIndex),
        [latestCharts, currentChartIndex]
    );

    const navigationDots = useMemo(() =>
            latestCharts.map((_, index) => (
                <button
                    key={index}
                    onClick={() => handleDotClick(index)}
                    className={`rounded-full transition-all duration-200 ${
                        index === currentChartIndex
                            ? 'bg-[var(--color-secondary)] w-3 md:w-5 h-2'
                            : 'bg-[#C0C0C0] hover:bg-gray-400 w-2 h-2'
                    }`}
                    aria-label={`Go to chart ${index + 1}`}
                />
            )),
        [latestCharts, currentChartIndex, handleDotClick]
    );

    // Combined data fetching effect
    useEffect(() => {
        const fetchData = async () => {
            await Promise.all([
                fetchLatestChart(),
                fetchRecentCharts()
            ]);
        };

        fetchData();
    }, [fetchLatestChart, fetchRecentCharts]);

    // Loading state
    if (loading) {
        return (
            <div className="mx-[16px] lg:mx-[24px] xl:mx-[64px] py-[32px]">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden">
            {/* Search Bar */}
            <div className="hidden md:flex justify-end pr-[46px] py-[26px]">
                <SearchBar />
            </div>

            <div className="pt-[26px] block md:hidden"></div>

            {/* Main Chart Display */}
            {currentChart?.imageURL ? (
                <div ref={chartDisplayRef} className="flex flex-col lg:flex-row mx-[16px] md:mx-[45px] gap-[48px] items-start">
                    {/* Desktop Image */}
                    <div className="hidden md:block flex-shrink-0">
                        <Image
                            src={currentChart.imageURL}
                            alt={currentChart.title}
                            width={493}
                            height={300}
                            className="rounded-[8px] w-full max-w-[493px]"
                            priority
                        />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col md:flex-1 min-w-0 max-w-full md:relative md:h-[300px]">
                        <div className="capitalize poppins-font font-medium text-[12px] pl-2 md:pl-0 md:text-[16px] text-[var(--color-secondary)] break-words">
                            {currentChart.category}
                        </div>
                        <div className="poppins-font font-medium text-[12px] md:text-[24px] mt-[12px] md:mt-3 break-words leading-tight">
                            {currentChart.title}
                        </div>

                        {/* Mobile Image */}
                        <div className="block md:hidden flex-shrink-0 my-[16px] md:my-0">
                            <Image
                                src={currentChart.imageURL}
                                alt={currentChart.title}
                                width={250}
                                height={152}
                                className="rounded-[8px] w-full max-w-[250px]"
                                priority
                            />
                        </div>

                        <div className="mt-0 md:mt-5 lg:mt-12 lato-font font-regular text-[10px] md:text-[16px] break-words leading-[18px] md:leading-[26px] line-clamp-2 overflow-hidden">
                            {currentChart.smallDescription}
                        </div>

                        <div className="flex justify-end mt-3 lg:mt-0 lg:absolute lg:bottom-0 lg:right-0">
                            <button
                                className="primary-button"
                                onClick={handleReadMore}
                            >
                                Read More
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center text-red-500">No chart data available</div>
            )}

            {/* Navigation Controls */}
            {latestCharts.length > 1 && (
                <div className="flex items-center justify-start md:justify-end mt-5 md:mt-12 mb-8 ml-[16px] md:mr-[45px]">
                    <div className="flex items-center gap-2 md:gap-4">
                        <NavigationButton
                            onClick={handlePrevChart}
                            direction="prev"
                            ariaLabel="Previous chart"
                        />

                        <div className="flex items-center gap-1 md:gap-2">
                            {navigationDots}
                        </div>

                        <NavigationButton
                            onClick={handleNextChart}
                            direction="next"
                            ariaLabel="Next chart"
                        />
                    </div>
                </div>
            )}

            {/* Ticker Carousel */}
            <div className="hidden md:block">
                <TickerCarousel />
            </div>

            {/* Fixed bottom ticker for mobile */}
            <div
                className="block md:hidden"
                style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    zIndex: 900,
                }}
            >
                <TickerCarousel />
            </div>

            {/* Latest Topics Section */}
            <div className="mx-[16px] md:mx-[45px] my-[24px]">
                <SectionHeader icon="/trend.png" title="Latest Topics" />
                <div className="flex flex-col gap-3 md:gap-5 lg:flex-row w-full lg:justify-around mt-[12px] md:items-center">
                    {filteredLatestCharts.map((chart, index) => (
                        <LatestTopicCard
                            chart={chart}
                            key={chart.id || index}
                            onChartSelect={handleChartSelect}
                        />
                    ))}
                </div>
            </div>

            {/* Recent Reports Section */}
            <div className="mt-[24px] md:mt-[64px] mx-[16px] md:mx-[45px]">
                <SectionHeader icon="/history.png" title="Recent Reports" />
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {recentCharts.map((chart, index) => (
                        <ChartCard chart={chart} key={chart.id || index} />
                    ))}
                </div>
            </div>
        </div>
    );
}