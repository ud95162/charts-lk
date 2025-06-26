/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            'localhost',
            'firebasestorage.googleapis.com',
            'flagcdn.com',
        ],
    },
};

export default nextConfig;
