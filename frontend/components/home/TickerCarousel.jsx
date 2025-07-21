"use client";
import React, { useEffect, useState, useMemo } from "react";

function TickerCarousel() {
    const [tickers, setTickers] = useState([]);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    useEffect(() => {
        const fetchTickers = async () => {
            try {
                const response = await fetch(`${baseUrl}/api/tickers`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                const data = await response.json();
                if (response.ok) {
                    setTickers(data);
                } else {
                    console.error("Failed to fetch tickers");
                }
            } catch (error) {
                console.error("Error fetching tickers:", error);
            }
        };
        fetchTickers();
    }, [baseUrl]);

    // Generate ticker items with message every 3rd
    const tickerItems = useMemo(() => {
        if (!tickers.length) return [];

        return tickers.flatMap((ticker, index) => {
            const items = [];

            items.push(
                <div
                    key={`ticker-${index}`}
                    className="flex flex-row poppins-font font-regular text-[11px] whitespace-nowrap"
                >
                    <div className="text-white">{ticker.label}</div>
                    <div
                        className={`ml-[4px] ${
                            ticker.value.startsWith("-")
                                ? "text-[var(--color-secondary)]"
                                : "text-white"
                        }`}
                    >
                        {ticker.value}
                    </div>
                </div>
            );

            if ((index + 1) % 3 === 0) {
                items.push(
                    <div
                        key={`message-${index}`}
                        className="poppins-font font-semibold text-[11px] text-[var(--color-yellow)] whitespace-nowrap"
                    >
                        Powered By Reliance Capital
                    </div>
                );
            }

            return items;
        });
    }, [tickers]);

    return (
        <div className="bg-[var(--footer-bottom-background)] w-full py-[17px] overflow-hidden">
            <div className="ticker-container">
                <div className="ticker-content">
                    {/* First set */}
                    <div className="ticker-items">
                        {tickerItems.map((item, i) => (
                            <div key={`item-${i}`} className="flex items-center">
                                {item}
                                <div className="w-[48px]" />
                            </div>
                        ))}
                    </div>

                    {/* Duplicate for seamless loop */}
                    <div className="ticker-items">
                        {tickerItems.map((item, i) => (
                            <div key={`item-dup-${i}`} className="flex items-center">
                                {item}
                                <div className="w-[48px]" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
                .ticker-container {
                    overflow: hidden;
                    width: 100%;
                }

                .ticker-content {
                    display: flex;
                    width: fit-content;
                    animation: scroll 60s linear infinite;
                }

                .ticker-items {
                    display: flex;
                    align-items: center;
                    flex-shrink: 0;
                    width: fit-content;
                }

                @keyframes scroll {
                    0% {
                        transform: translateX(0);
                    }
                    100% {
                        transform: translateX(-50%);
                    }
                }

                .ticker-container:hover .ticker-content {
                    animation-play-state: paused;
                }

                /* Ensure proper display on mobile */
                @media (max-width: 768px) {
                    .ticker-content {
                        animation-duration: 45s; /* Slightly faster on mobile */
                    }
                }
            `}</style>
        </div>
    );
}

export default TickerCarousel;