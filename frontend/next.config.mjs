/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'localhost',
                port: '3001',
                pathname: '/api/uploads/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '3001',
                pathname: '/api/uploads/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '3000',
                pathname: '/api/uploads/**',
            },
            {
                protocol: 'https',
                hostname: 'charts.lk',
                pathname: '/uploads/**',
            },
            {
                protocol: 'http',
                hostname: '93.127.172.148',
                pathname: '/uploads/**',
            },
            {
                protocol: 'https',
                hostname: 'firebasestorage.googleapis.com',
                pathname: '/v0/**',
            },
            {
                protocol: 'https',
                hostname: '*.ngrok-free.app',
                pathname: '/**',
            },
        ],
    },
    allowedDevOrigins: ['*.*'], // or whatever your ngrok URL is

};

export default nextConfig;
