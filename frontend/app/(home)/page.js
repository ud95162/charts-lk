"use client"
import TickerCarousel from "@/components/home/TickerCarousel";
import { useEffect, useState } from "react";
import SearchBar from "@/components/home/SearchBar";
import Image from "next/image";
import ChartCard from "@/components/ChartCard";
import {useRouter} from "next/navigation";

export default function Home() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
  const [latestCharts, setLatestCharts] = useState([]);
  const [charts, setCharts] = useState([]);
  const [recentCharts, setRecentCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const router = useRouter();

  const fetchLatestChart = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/charts/encrypted?page=1&limit=20`);
      const data = await response.json();
      const chartsData = data.data;
      if (response.ok) {
        setCharts(chartsData);
        setLatestCharts(chartsData.slice(0, 4));
        setRecentCharts(chartsData.slice(4));
      } else {
        console.error("Failed to fetch latest chart");
      }
    } catch (error) {
      console.error("Error fetching charts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevChart = () => {
    setCurrentChartIndex((prev) =>
        prev === 0 ? latestCharts.length - 1 : prev - 1
    );
  };

  const handleNextChart = () => {
    setCurrentChartIndex((prev) =>
        prev === latestCharts.length - 1 ? 0 : prev + 1
    );
  };

  const handleDotClick = (index) => {
    setCurrentChartIndex(index);
  };

  // New function to handle chart selection from LatestTopicCard
  const handleChartSelect = (selectedChart) => {
    const chartIndex = latestCharts.findIndex(chart => chart === selectedChart);
    if (chartIndex !== -1) {
      setCurrentChartIndex(chartIndex);
    }
  };

  useEffect(() => {
    fetchLatestChart();
  }, []);

  const currentChart = latestCharts[currentChartIndex];

  const LatestTopicCard = ({chart}) => {
    return(
        <div className="p-[12px] bg-[#F9F9F9] w-[435px] h-[122px] rounded-[8px] hover:bg-white hover:shadow-xl transition duration-200">
          <div className="flex flex-row justify-between items-center">
            <div className="poppins-font font-medium text-[16px] text-[var(--color-secondary)] break-words">
              {chart.category}
            </div>
            <Image
                src={'/arrow-green.png'}
                alt={'see more'}
                width={16}
                height={12}
                className="cursor-pointer"
                onClick={() => handleChartSelect(chart)}
            />
          </div>
          <div className="lato-font font-regular text-[16px] mt-3 leading-[26px]">
            {chart.title}
          </div>
        </div>
    );
  }
  return (
      <div className="w-full overflow-hidden">
        <div className="flex justify-end pr-[46px] py-[26px]">
          <SearchBar />
        </div>

        {loading ? (
            <div className="flex items-center justify-center h-[400px] text-gray-500 text-lg">
              Loading latest chart...
            </div>
        ) : currentChart?.imageURL ? (
            <div className="flex flex-col lg:flex-row mx-[45px] gap-[48px] items-start ">
              <div className="flex-shrink-0">
                <Image
                    src={currentChart.imageURL}
                    alt={currentChart.title}
                    width={493}
                    height={300}
                    className="rounded-[8px] w-full max-w-[493px]"
                />
              </div>
              <div className="flex-1 min-w-0 max-w-full relative h-[300px]">
                <div className="poppins-font font-medium text-[16px] text-[var(--color-secondary)] break-words">
                  {currentChart.category}
                </div>
                <div className="poppins-font font-medium text-[24px] mt-3 break-words leading-tight">
                  {currentChart.title}
                </div>
                <div
                    className="mt-12 lato-font font-regular text-[16px] break-words leading-[26px] line-clamp-2 overflow-hidden"
                >
                  {currentChart.smallDescription}
                </div>
                <div className="absolute bottom-0 right-0">
                  <button
                      className="primary-button"
                      onClick={() => router.push(`/chart/${currentChart.id}`)}
                  >Read More</button>
                </div>
              </div>
            </div>
        ) : (
            <div className="text-center text-red-500">No chart data available</div>
        )}

        {/* Navigation Controls */}
        {latestCharts.length > 1 && (
            <div className="flex items-center justify-end mt-12 mb-8 mr-[45px]">
              <div className="flex items-center gap-4">
                {/* Previous Button */}
                <button
                    onClick={handlePrevChart}
                    className="w-6 h-6 rounded-full border-2 border-[#C0C0C0] flex items-center justify-center hover:border-[var(--color-secondary)] transition-colors duration-200 cursor-pointer"
                    aria-label="Previous chart"
                >
                  <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-[#C0C0C0] hover:text-[var(--color-secondary)]"
                  >
                    <polyline points="15,18 9,12 15,6"></polyline>
                  </svg>
                </button>

                {/* Dots Navigation */}
                <div className="flex items-center gap-2">
                  {latestCharts.map((_, index) => (
                      <button
                          key={index}
                          onClick={() => handleDotClick(index)}
                          className={`w-2 h-2 rounded-full transition-all duration-200 ${
                              index === currentChartIndex
                                  ? 'bg-[var(--color-secondary)] w-5'
                                  : 'bg-[#C0C0C0] hover:bg-gray-400'
                          }`}
                          aria-label={`Go to chart ${index + 1}`}
                      />
                  ))}
                </div>

                {/* Next Button */}
                <button
                    onClick={handleNextChart}
                    className="w-6 h-6 rounded-full border-2 border-[#C0C0C0] flex items-center justify-center hover:border-[var(--color-secondary)] transition-colors duration-200 cursor-pointer"
                    aria-label="Next chart"
                >
                  <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-[#C0C0C0] hover:text-[var(--color-secondary)]"
                  >
                    <polyline points="9,18 15,12 9,6"></polyline>
                  </svg>
                </button>
              </div>
            </div>
        )}

        <TickerCarousel />

        <div className="mx-[45px] my-[24px]">
          <div className="flex flex-row w-fit gap-[24px] items-center mb-6">
            <Image
                src={'/trend.png'}
                alt={"trend"}
                width={36}
                height={36}
            />
            <div className="poppins-font font-medium text-[24px] text-[var(--footer-bottom-background)]">
              Latest Topics
            </div>
          </div>
          <div className="flex flex-row w-full justify-between mt-[12px]">
            {latestCharts.filter((_, index) => index !== currentChartIndex).map((chart, index) => (
                <LatestTopicCard chart={chart} key={index} />
            ))}
          </div>
        </div>

        <div className="mt-[64px] mx-[45px]">
          <div className="flex flex-row w-fit gap-[24px] items-center mb-6">
            <Image
                src={'/history.png'}
                alt={"trend"}
                width={36}
                height={36}
            />
            <div className="poppins-font font-medium text-[24px] text-[var(--footer-bottom-background)]">
              Recent Reports
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentCharts.map((chart, index) => (
                <ChartCard chart={chart} key={index} />
            ))}
          </div>
        </div>
      </div>
  );
}