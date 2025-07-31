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
        <div className="mx-auto w-[289px] md:w-[360px] mb-10">
            <div className="capitalize pl-4 poppins-font font-medium text-[12px] md:text-[16px] text-[var(--color-secondary)] break-words mb-[14px] md:mb-[16px] cursor-pointer" onClick={()=>router.push(`/category/${chart.slug}`)}>
                {chart.category}
            </div>
            <div className="w-fit h-fit bg-[var(--footer-bottom-background)] cursor-pointer"  onClick={() => router.push(`/chart/${chart.id}`)}>
                <Image
                    src={chart.imageURL}
                    alt={chart.title}
                    width={360}
                    height={219}
                    className="max-h-[219px] transition-transform duration-500 ease-in-out hover:scale-95 border-0 text-white"
                />
            </div>


            <div className="mt-[16px] md:mt-[24px] lato-font font-regular text-[12px] leading-[24px] md:text-[16px] md:leading-[26px] mb-[16px] text-[#484848] cursor-pointer"  onClick={() => router.push(`/chart/${chart.id}`)}>
                {chart.title}
            </div>
            <div className="flex flex-row justify-between items-end">
                <div className="poppins-font font-semibold text-[10px] md:text-[14px] ">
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