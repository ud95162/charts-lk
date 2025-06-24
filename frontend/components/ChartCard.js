import React from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";

function ChartCard({chart}) {
    const router = useRouter();
    const formattedDate = new Date(chart.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="mx-auto w-[360px] mb-10">
            <div className="pl-4 poppins-font font-medium text-[16px] text-[var(--color-secondary)] break-words mb-[16px]">
                {chart.category}
            </div>
            <Image
                src={chart.imageURL}
                alt={chart.title}
                width={360}
                height={219}
            />
            <div className="mt-[24px] lato-font font-regular text-[16px] leading-[26px] mb-[16px] text-[#484848]">
                {chart.title}
            </div>
            <div className="flex flex-row justify-between items-center">
                <div className="poppins-font font-semibold text-[14px] ">
                    {formattedDate}
                </div>
                <div
                    className="primary-button"
                    onClick={() => router.push(`/chart/${chart.id}`)}
                >
                    Read More
                </div>
            </div>
        </div>
    );
}

export default ChartCard;