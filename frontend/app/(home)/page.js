"use client"
import TickerCarousel from "@/components/home/TickerCarousel";
import React, {useEffect, useRef, useState} from "react";
import SearchBar from "@/components/home/SearchBar";
import Image from "next/image";
import ChartCard from "@/components/ChartCard";
import {useRouter} from "next/navigation";
import CategoryNavBar from "@/components/home/CategoryNavBar";

export default function Home() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
  const [latestCharts, setLatestCharts] = useState([]);
  const [charts, setCharts] = useState([]);
  const [recentCharts, setRecentCharts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const router = useRouter();

  const chartDisplayRef = useRef(null);

  // const fetchLatestChart = async () => {
  //   try {
  //     console.log("Fetching latest chart...");
  //     const res = await fetch(`${baseUrl}/api/charts/encrypted?page=1&limit=10`);
  //     // const data = await response.json();
  //     // console.log(data);
  //     // const chartsData = data.data;
  //     // if (response.ok) {
  //     //   setCharts(chartsData);
  //     //   setLatestCharts(chartsData.slice(0, 4));
  //     // } else {
  //     //   console.error("Failed to fetch latest chart");
  //     // }
  //     const text = await res.text();
  //     console.log(text)
  //     try {
  //       const data = JSON.parse(text);
  //       console.log("✅ Parsed JSON:", data);
  //
  //       const chartsData = data.data;
  //       setCharts(chartsData);
  //       setLatestCharts(chartsData.slice(0, 4));
  //
  //     }
  //     catch (e) {
  //       console.error("❌ Not valid JSON. Response was:");
  //       console.error(text); // This will show you the HTML or error message
  //     }
  //     if (!res.ok) {
  //       const errText = await res.text();
  //       console.log(errText);
  //       console.error('Bad response:', res.status, errText);
  //       return;
  //     }
  //     else{
  //       console.log("res.json(): ", await res.json());
  //     }
  //   } catch (error) {
  //     console.error("Error fetching charts:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Enhanced fetchLatestChart with comprehensive debugging
  const fetchLatestChart = async () => {
    try {
      console.log("🔍 Debug Info:");
      console.log("Base URL:", baseUrl);
      console.log("Full URL:", `${baseUrl}/api/charts/encrypted?page=1&limit=10`);

      const response = await fetch(`${baseUrl}/api/charts/encrypted?page=1&limit=10`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
      });

      console.log("📊 Response Info:");
      console.log("Status:", response.status);
      console.log("Headers:", Object.fromEntries(response.headers.entries()));

      // Check if response is HTML (ngrok warning page)
      const contentType = response.headers.get('content-type');
      console.log("Content-Type:", contentType);

      if (contentType && contentType.includes('text/html')) {
        console.error("❌ Received HTML instead of JSON - ngrok warning page detected");
        const htmlText = await response.text();
        console.log("HTML content:", htmlText.substring(0, 200) + "...");
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ HTTP Error:", response.status, errorText);
        return;
      }

      const data = await response.json();
      console.log("✅ Successfully parsed JSON:", data);

      const chartsData = data.data;
      setCharts(chartsData);
      setLatestCharts(chartsData.slice(0, 4));

    } catch (error) {
      console.error("❌ Fetch Error:", error);
      console.error("Error type:", error.constructor.name);
      console.error("Error message:", error.message);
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

  // Updated function to handle chart selection from LatestTopicCard
  const handleChartSelect = (selectedChart) => {
    const chartIndex = latestCharts.findIndex(chart => chart.id === selectedChart.id);
    if (chartIndex !== -1) {
      setCurrentChartIndex(chartIndex);
      // Use setTimeout to ensure the state update has completed before scrolling
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }, 100);
    }
  };

  const fetchRecentCharts = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/latest-from-each`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
      });
      const data = await response.json();
      if (response.ok) {
        setRecentCharts(data);
      } else {
        console.error("Failed to fetch recent charts");
      }
    }catch (error) {
      console.error("Error fetching charts:", error);
    }
  }

  useEffect(() => {
    console.log("base url: ", baseUrl);
    fetchLatestChart();
    fetchRecentCharts();
  }, []);

  const currentChart = latestCharts[currentChartIndex];

  const LatestTopicCard = ({chart}) => {
    return(
        <div className="p-[12px] bg-[#F9F9F9] w-full md:w-[435px] h-fit md:h-[122px] rounded-[8px] hover:bg-white hover:shadow-xl transition duration-200">
          <div className="flex flex-row justify-between items-center">
            <div className="capitalize poppins-font font-medium text-[12px] md:text-[16px] text-[var(--color-secondary)] break-words">
              {chart.category}
            </div>
            <Image
                src={'/arrow-green.png'}
                alt={'see more'}
                width={16}
                height={12}
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => handleChartSelect(chart)}
            />
          </div>
          <div className="lato-font font-regular text-[12px] md:text-[16px] mt-3 leading-[24px] md:leading-[26px]">
            {chart.title}
          </div>
        </div>
    );
  }

  if (loading) {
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
      <div className="w-full overflow-hidden  ">

        {/*<div className="hidden md:flex justify-end pr-[46px] py-[26px]">*/}
        {/*  <SearchBar />*/}
        {/*</div>*/}

        <div className="pt-[26px] block md:hidden"></div>
        {loading ? (
            <div className="flex items-center justify-center h-[400px] text-gray-500 text-lg">
              Loading latest chart...
            </div>
        ) : currentChart?.imageURL ? (
            <div ref={chartDisplayRef} className="flex flex-col lg:flex-row mx-[16px] md:mx-[45px] gap-[48px] items-start mt-30">
              <div className="hidden md:block flex-shrink-0">
                <Image
                    src={currentChart.imageURL}
                    alt={currentChart.title}
                    width={493}
                    height={300}
                    className="rounded-[8px] w-full max-w-[493px]"
                />
              </div>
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

                        <div className="mt-0 md:mt-5 lg:mt-12 lato-font font-regular text-[10px] md:text-[16px] break-words leading-[18px] md:leading-[26px] overflow-hidden">
                            {currentChart.smallDescription}
                        </div>

                        <div className="flex justify-end mt-3 lg:mt-0 lg:absolute lg:bottom-0 lg:right-0">
                            <button
                                className="primary-button"
                                onClick={() => router.push(`/chart/${currentChart.id}`)}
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
                {/* Previous Button */}
                <button
                    onClick={handlePrevChart}
                    className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-[#C0C0C0] flex items-center justify-center hover:border-[var(--color-secondary)] transition-colors duration-200 cursor-pointer"
                    aria-label="Previous chart"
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
                    <polyline points="15,18 9,12 15,6"></polyline>
                  </svg>
                </button>

                {/* Dots Navigation */}
                <div className="flex items-center gap-1 md:gap-2">
                  {latestCharts.map((_, index) => (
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
                  ))}
                </div>

                {/* Next Button */}
                <button
                    onClick={handleNextChart}
                    className="w-5 h-5 md:w-6 md:h-6 rounded-full border-2 border-[#C0C0C0] flex items-center justify-center hover:border-[var(--color-secondary)] transition-colors duration-200 cursor-pointer"
                    aria-label="Next chart"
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
                    <polyline points="9,18 15,12 9,6"></polyline>
                  </svg>
                </button>
              </div>
            </div>
        )}

        <div className="hidden md:block">
          <TickerCarousel />
        </div>

        {/* Fixed bottom ticker */}
        <div className="block md:hidden" style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          width: '100%',
          zIndex: 900,
        }}>
          <TickerCarousel/>
        </div>

        <div className="mx-[16px] md:mx-[45px] my-[24px]">
          <div className="flex flex-row w-fit gap-[12px] md:gap-[24px] items-center mb-6">
            <Image
                src={'/trend.png'}
                alt={"trend"}
                width={36}
                height={36}
                className="hidden md:block"
            />
            <Image
                src={'/trend.png'}
                alt={"trend"}
                width={24}
                height={24}
                className="block md:hidden"
            />
            <div className="poppins-font font-medium text-[14px] md:text-[24px] text-[var(--footer-bottom-background)]">
              Latest Topics
            </div>
          </div>
          <div className="flex flex-col gap-3 md:gap-5 lg:flex-row w-full lg:justify-around mt-[12px] md:items-center">
            {latestCharts.filter((_, index) => index !== currentChartIndex).map((chart, index) => (
                <LatestTopicCard chart={chart} key={index} />
            ))}
          </div>
        </div>

        <div className="mt-[24px] md:mt-[64px] mx-[16px] md:mx-[45px]">
          <div className="flex flex-row w-fit gap-[12px] md:gap-[24px] items-center mb-[12px] md:mb-6">
            <Image
                src={'/history.png'}
                alt={"trend"}
                width={36}
                height={36}
                className="hidden md:block"
            />
            <Image
                src={'/history.png'}
                alt={"trend"}
                width={24}
                height={24}
                className="block md:hidden"
            />
            <div className="poppins-font font-medium text-[14px] md:text-[24px] text-[var(--footer-bottom-background)]">
              Recent Reports
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {recentCharts.map((chart, index) => (
                <ChartCard chart={chart} key={index} />
            ))}
          </div>
        </div>
      </div>
  );
}