import React from 'react';
import TickerCarousel from "@/components/home/TickerCarousel";
import Image from "next/image";
import {FaFacebookF, FaLinkedinIn, FaTwitter} from "react-icons/fa";

function Contact(props) {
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
                <TickerCarousel/>
            </div>

            <div className="mx-[16px] lg:mx-[64px] py-[24px] my-[20px] lg:my-[50px]">
                <div className="poppins-font capitalize font-medium text-[13px] md:text-[24px] text-[var(--footer-bottom-background)] text-center">
                    Contact Us
                </div>
                <hr className="block md:hidden lg:hidden mt-[12px] text-[#C0C0C0]"/>

                <div className="mt-[24px] md:mt-[48px] lg:mt-[64px] mx-auto flex flex-col md:flex-col lg:flex-row md:items-start lg:items-center md:gap-[32px] lg:justify-around" >
                    <div className="md:text-center lg:text-left md:mx-auto lg:mx-0">
                        <Image
                            src={'/logo.png'}
                            alt={'Charts.lk'}
                            width={194}
                            height={58}
                            className="mx-auto md:mx-auto lg:mx-0"
                        />
                        <div className="uppercase md:uppercase lg:capitalize mt-[32px] md:mt-[48px] lg:mt-[117px] poppins-font font-medium text-[16px] text-[var(--color-secondary)] md:text-[var(--color-secondary)] lg:text-black">
                            Address
                        </div>
                        <div className="mt-[16px] poppins-font font-medium text-[16px] text-[#AAAAAA] px-[14.5px] md:px-0 lg:px-0">
                            <span className="font-medium text-black md:text-black lg:text-[#AAAAAA] md:font-medium lg:font-normal">Charts.lk</span><br/>
                            No: 561, Cinnamon Grand,<br/>
                            No 77, Gall Road, Colombo, Sri Lanka.
                        </div>
                    </div>

                    <div className="md:text-center lg:text-left md:mx-auto lg:mx-0">
                        <div className="uppercase poppins-font font-medium text-[16px] text-[var(--color-secondary)] mt-[32px] md:mt-0 lg:mt-0">
                            Telephone
                        </div>
                        <div className="mt-[24px] px-[14.5px] md:px-0 lg:px-[14.5px]">
                            <div className="uppercase poppins-font font-medium text-[16px]">
                                general
                            </div>
                            <div className="mt-[10px] text-[#AAAAAA] poppins-font font-medium text-[16px]">
                                +94 11 484 8947
                            </div>

                            <div className="mt-[40px] md:mt-[32px] lg:mt-[40px] uppercase poppins-font font-medium text-[16px]">
                                Editorial
                            </div>
                            <div className="mt-[10px] text-[#AAAAAA] poppins-font font-medium text-[16px]">
                                Sanjeewa Dayarathne - +94 71 050 4611
                            </div>

                            <div className="mt-[40px] md:mt-[32px] lg:mt-[40px] uppercase poppins-font font-medium text-[16px]">
                                Operation
                            </div>
                            <div className="mt-[10px] text-[#AAAAAA] poppins-font font-medium text-[16px]">
                                Suhini Fernando - +94 77 770 2646
                            </div>
                        </div>
                    </div>

                    <div className="md:text-center lg:text-left md:mx-auto lg:mx-0">
                        <div className="uppercase poppins-font font-medium text-[16px] text-[var(--color-secondary)] mt-[32px] md:mt-0 lg:mt-0">
                            email
                        </div>
                        <div className="mt-[24px] px-[14.5px] md:px-0 lg:px-[14.5px]">
                            <div className="uppercase poppins-font font-medium text-[16px]">
                                Data Visualisation & Research inquiries
                            </div>
                            <div className="mt-[10px] text-[#AAAAAA] poppins-font font-medium text-[16px]">
                                sanjeewa@feedback.lk
                            </div>

                            <div className="mt-[40px] md:mt-[32px] lg:mt-[40px] uppercase poppins-font font-medium text-[16px]">
                                Platinum Research & Advertising inquiries
                            </div>
                            <div className="mt-[10px] text-[#AAAAAA] poppins-font font-medium text-[16px]">
                                suhini@reliancecapital.lk
                            </div>
                        </div>

                        <div className="mt-[32px] md:mt-[32px] lg:mt-[24px] uppercase poppins-font font-medium text-[16px] text-[var(--color-secondary)]">
                            Social media
                        </div>
                        <div className="mx-10 md:mx-0 lg:mx-0 mt-[24px] px-[14.5px] md:px-0 lg:px-[14.5px] flex flex-row justify-around md:justify-center lg:justify-start gap-[64px] md:gap-[48px] lg:gap-[64px]">
                            <a href="https://web.facebook.com/profile.php?id=100035319913777" target="_blank" rel="noopener noreferrer">
                                <FaFacebookF className="w-[20px] h-[20px] text-black hover:scale-110 transition-transform" />
                            </a>
                            <a href="https://www.linkedin.com/in/charts-lk-71a846157/recent-activity/all/" target="_blank" rel="noopener noreferrer">
                                <FaLinkedinIn className="w-[20px] h-[20px] text-black hover:scale-110 transition-transform" />
                            </a>
                            <a href="https://x.com/ChartsLk" target="_blank" rel="noopener noreferrer">
                                <FaTwitter className="w-[20px] h-[20px] text-black hover:scale-110 transition-transform" />
                            </a>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Contact;