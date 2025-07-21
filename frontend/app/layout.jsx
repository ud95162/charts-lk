//app/layout.jsx
import React from "react";
import {Inter, Poppins, Roboto, Roboto_Condensed, Lato} from "next/font/google";
import {Toaster} from "react-hot-toast";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Script from "next/script";

// Font setup
const inter = Inter({subsets: ["latin"], variable: "--font-inter"});
const roboto = Roboto({weight: ["400", "600"], subsets: ["latin"], variable: "--font-roboto"});
const poppins = Poppins({weight: ["400", "600"], subsets: ["latin"], variable: "--font-poppins"});
const lato = Lato({weight: ["400", "700"], subsets: ["latin"], variable: "--font-lato"});
const robotoCondensed = Roboto_Condensed({
    weight: ["400", "600"],
    subsets: ["latin"],
    variable: "--font-robotoCondensed"
});

export const metadata = {
    title: 'Charts.lk',
    icons: {
        icon: '/favicon.png', // make sure this file exists in the /public folder
    },
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning={true}
            className={`${inter.variable} ${roboto.variable} ${poppins.variable} ${robotoCondensed.variable}`}
        >
        <body className="font-sans antialiased m-0">
        <Toaster
            position="top-right"
            toastOptions={{
                style: {
                    color: 'black',
                    fontWeight: '500',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)'
                },
                success: {
                    iconTheme: {
                        primary: 'white',
                        secondary: '#10B981'
                    }
                },
                error: {
                    iconTheme: {
                        primary: 'white',
                        secondary: '#EF4444'
                    }
                }
            }}
        />
        <Header/>
        <Script
            src="https://www.payhere.lk/lib/payhere.js"
            strategy="afterInteractive"
            // onLoad={() => console.log("PayHere script loaded")}
        />
        <div className="mt-[80px] md:mt-[100px]">
            {children}
        </div>
        <Footer/>
        </body>
        </html>
    );
}