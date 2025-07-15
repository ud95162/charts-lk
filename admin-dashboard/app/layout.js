//app/layout.jsx
import React from "react";
import {Inter, Poppins, Roboto, Roboto_Condensed} from "next/font/google";
import {Toaster} from "react-hot-toast";
import "./globals.css";
import ClientLayout from "./client-layout";

// Font setup
const inter = Inter({subsets: ["latin"], variable: "--font-inter"});
const roboto = Roboto({weight: ["400", "600"], subsets: ["latin"], variable: "--font-roboto"});
const poppins = Poppins({weight: ["400", "600"], subsets: ["latin"], variable: "--font-poppins"});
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
        <body className="font-sans antialiased">
        <Toaster
            position="top-right"
            toastOptions={{
                style: {
                    background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 50%, #FF1493 100%)',
                    color: 'white',
                    fontWeight: '600',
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
        <ClientLayout>{children}</ClientLayout>
        </body>
        </html>
    );
}