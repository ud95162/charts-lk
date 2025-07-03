"use client"
import React from 'react';
import Link from "next/link";
import Image from "next/image";
import { FaFacebookF, FaLinkedinIn, FaTwitter } from 'react-icons/fa';
import {usePathname} from "next/navigation";


function Footer(props) {
    const pathName = usePathname();

    const FooterNav = ({text, path}) =>{
        return (
            <Link
                href={path}
                className="text-[12px] md:text-[16px] text-[var(--footer-bottom-background)] poppins-font font-medium"
            >
                {text}
            </Link>
        );
    }

    const FooterBottomNav = ({text, path}) =>{
        return (
            <Link
                href={path}
                className="text-[12px] text-[var(--footer-bottom-background)] lato-font font-medium"
            >
                {text}
            </Link>
        )
    }
    return (
        <div className={`bg-[#F9F9F9] p-[16px] md:px-[70px] md:py-[27px] w-full h-fit rounded-tl-[60px] md:rounded-tl-[80px] mb-[50px] md:mb-0 ${(pathName !== "/" && !pathName.startsWith("/reset-password")) ? "md:mb-[50px]" : ""}`}>
            <div className="flex flex-row justify-end items-center gap-[30px] md:gap-[57px]">
                <FooterNav text="Home" path="/"/>
                <FooterNav text="About Us" path="/about"/>
                <FooterNav text="Research" path="/research"/>
                <FooterNav text="Contact Us" path="/contact"/>
            </div>
            <hr className="border-black bg-black my-[26px]"/>
            <div className="flex flex-col md:flex-row justify-between gap-[16px] md:gap-[57px] md:items-start">
                <div className="flex flex-col items-center justify-start m-0 p-0">
                    <Image
                        src="/logo.png"
                        alt="Charts.lk"
                        width={194}
                        height={58}
                        className="hidden md:block min-w-[194px] min-h-[58px]"
                    />

                    <Image
                        src="/logo.png"
                        alt="Charts.lk"
                        width={107}
                        height={32}
                        className="block md:hidden min-w-[107px] min-h-[32px]"
                    />

                    <div className="flex flex-row items-center gap-[24px] mt-[12px] md:mt-[48px]">
                        <a href="https://web.facebook.com/profile.php?id=100035319913777" target="_blank" rel="noopener noreferrer">
                            <FaFacebookF className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] text-black hover:scale-110 transition-transform" />
                        </a>
                        <a href="https://www.linkedin.com/in/charts-lk-71a846157/recent-activity/all/" target="_blank" rel="noopener noreferrer">
                            <FaLinkedinIn className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] text-black hover:scale-110 transition-transform" />
                        </a>
                        <a href="https://x.com/ChartsLk" target="_blank" rel="noopener noreferrer">
                            <FaTwitter className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] text-black hover:scale-110 transition-transform" />
                        </a>
                    </div>
                </div>
                <div className="flex flex-col items-center justify-start">
                    <div className="w-full text-left text-[12px] md:text-[16px] text-[var(--footer-bottom-background)] poppins-font font-medium mb-[12px] md:mb-[24px]">
                        Disclaimer
                    </div>
                    <div>
                        <p className="text-[10px] md:text-[14px] lato-font font-regular text-[#1A1818] leading-[14px] md:leading-[19.6px]">
                            Charts represents an assessment of the market environment as of the date indicated and it
                            is subject to change; and is not intended to be a forecast of future events or a guarantee
                            of future results. This information should not be relied upon by the reader as research or
                            investment advice regarding the funds or any issuer or security in particular. The strategies
                            discussed are strictly for illustrative and educational purposes and should not be construed
                            as a recommendation to purchase or sell, or an offer to sell or a solicitation of an offer
                            to buy any security. There is no guarantee that any strategies discussed will be effective.
                            <br/>
                            <br/>
                            The information presented does not take into consideration commissions, tax implications,
                            or other transactions costs, which may significantly affect the economic consequences of a
                            given strategy or investment decision. This document contains general information only and
                            does not take into account an individual’s financial circumstances. An assessment should be
                            made as to whether the information is appropriate in individual circumstances and consideration
                            should be given to talking to a financial advisor before making an investment decisions.
                        </p>
                    </div>
                </div>
            </div>
            <hr className="border-black bg-black my-[26px]"/>

            <div className="hidden md:block">
                <div className="flex flex-row justify-between items-center">
                    <div className="text-[10px] lato-font font-medium text-[var(--footer-bottom-background)] leading-[12px]">
                        © 2025 Charts.lk. All rights reserved.
                    </div>
                    <div className="flex flex-row items-center gap-[32px] ">
                        <FooterBottomNav text="Term of Use" path="/term-of-use"/>
                        <FooterBottomNav text="Privacy Policy" path="/privacy-policy"/>
                        <FooterBottomNav text="Cookies Policy" path="/cookies-policy"/>
                    </div>
                </div>
            </div>

            <div className="block md:hidden">
                <div className="flex flex-col  items-center">
                    <div className="flex flex-row justify-between w-full">
                        <FooterBottomNav text="Term of Use" path="/term-of-use"/>
                        <FooterBottomNav text="Privacy Policy" path="/privacy-policy"/>
                        <FooterBottomNav text="Cookies Policy" path="/cookies-policy"/>
                    </div>
                    <hr className="w-full h-[1px] bg-[#6D6D6D] border-none my-[12px]" />
                    <div className="text-[8px] md:text-[10px] lato-font font-medium text-[var(--footer-bottom-background)] leading-[12px]">
                        © 2025 Charts.lk. All rights reserved.
                    </div>
                </div>
            </div>

        </div>
    );
}

export default Footer;