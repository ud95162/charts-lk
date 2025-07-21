import React from 'react';
import TickerCarousel from "@/components/home/TickerCarousel";
import Image from "next/image";

function About(props) {
    const team = [
        {
            image:'/team-1.png',
            name:'Viraj Perera',
            role:'Managing Director',
            points: ["LLM (Banking & Finance) - University of Buckinghamshire, London",
                "MBA (Marketing) - University of Buckinghamshire, London",
                "Post Graduate Diploma - Commercial Law - University of Buckinghamshire, London",
                "Post Graduate Diploma Marketing",
                "Diploma in Marketing",
                "License Financial Broker by IBSL",
                "Former Director at Seylan Merchant Bank, Financial Brokers (2010 – 2017)",
                "Former General Manager at Capital Alliance Financial Brokers (2007-10)",
                "Former Assistant General Manager at First Capital Financial Brokers (2004-2007)"],
            about:[],
            middle: true
        },
        {
            image:'/team-2.png',
            name:'Gihan Hemachandra',
            role:'Director',
            points: ["MBA in Finance - University of Colombo",
                "CIMA, ACMA",
                "Chief Executive Officer – Capital Alliance (2012-2018)",
                "Head of Dealing – Ceylico Shriram Securities (2010-2012)",
                "Manager Investment – Union Assurance (2002-2011)"],
            about:[]
        },
        {
            image:'/team-3.png',
            name:'Suhini Fernando',
            role:'Director/ CEO',
            points: ["MBA ( University of Bolton - UK)"],
            about:["Suhini Fernando demonstrates over 20-year history of multi-faceted" +
            " experience in Sri Lankan capital markets, comprising diversified expertise in financial services including, treasury, investment management and capital market strategy.",
            "She currently operates as the Director/ Chief Executive Officer of Reliance Capital" +
            " (Pvt) Ltd. An industry veteran, Suhini Fernando holds key board positions in a number of companies both within and external to Reliance Holdings (Pvt) Ltd."],
            middle: true
        },
        {
            image:'/team-4.png',
            name:'Sanjeewa Dayarathne',
            role:'Head of Research',
            points: ["MSc. in Business Analysis - RGU Aberdeen - UK",
                "MSc. in Financial Mathematics - University of Colombo",
                "MBA in Finance - University of Colombo",
                "BSc. in Statistics - University of Colombo",
                "Visiting Lecturer at University of Colombo, J’Pura, IIT"],
            about:[]
        },
        {
            image:'/team-5.png',
            name:'Akila Hewage',
            role:'Head of IT',
            points: ["MSc in Big Data Analytics- RGU - Scotland (reading) "],
            about:["Akila Hewage possesses over 12 years of experience in the IT industry with a" +
            " strong background in UI/UX designing, software development and system management.",
            "He is currently heading the mobile application division and also the managing the training and development of Centavo Pvt. Ltd."
            ],
            middle: true
        },
    ]

    const TeamCard = ({member}) => {
        return (
            <div className="flex flex-col lg:flex-row gap-[24px] w-full md:w-fit mt-[32px]">
                <div className={`${member.middle ? "mx-auto md:mx-0": ""}`}>
                    <Image
                        src={member.image}
                        alt={member.name}
                        width={194}
                        height={230}
                        className="rounded-[8px] w-[194px]"
                    />

                    <div className="mt-[16px] poppins-font font-medium text-[14px]">
                        {member.name}
                    </div>
                    <div className="mt-[5px] poppins-font font-regular text-[12px] text-[var(--color-secondary)] ">
                        {member.role}
                    </div>
                </div>
                <div className="w-full xl:w-[382px]">
                    <div>
                        <ul className="list-disc list-inside lato-font text-[10px] text-[#484848] leading-[26px]">
                            {member.points.map((point, index) => (
                                <li key={index}>{point}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="mt-6">
                        <ul className="list-none lato-font text-[10px] text-[#484848] leading-[26px]">
                            {member.about.map((about, index) => (
                                <li key={index} className="mb-6">{about}</li>
                            ))}
                        </ul>
                    </div>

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
                <TickerCarousel/>
            </div>

            <div className="mx-[16px] md:mx-[64px] py-[85px] my-[18px] md:my-[50px]">
                <div className="poppins-font capitalize font-medium text-[13px] md:text-[24px] text-[var(--footer-bottom-background)] text-center">
                    The Team
                </div>
                <hr className="block md:hidden mt-[12px] text-[#C0C0C0]"/>
                <div className="md:mt-[24px] mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-6 lg:justify-center xl:place-items-center">
                        {team.map((member, index) => (
                            <TeamCard member={member} key={index}/>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default About;