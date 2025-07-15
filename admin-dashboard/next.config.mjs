/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            'localhost',
            'firebasestorage.googleapis.com',
            'flagcdn.com',
            'charts.lk',
        ],
    },
    allowedDevOrigins: ['https://627c46b994d5.ngrok-free.app'], // or whatever your ngrok URL is
};

export default nextConfig;
