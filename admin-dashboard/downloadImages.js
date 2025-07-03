// const fs = require('fs');
// const axios = require('axios');
// const AdmZip = require('adm-zip');
// const path = require('path');

import fs from "fs"
import path from "path"
import AdmZip from "adm-zip"
import axios from "axios"
import dotenv from "dotenv"

// Load environment variables
dotenv.config()

// Read URLs from urls.txt file
const readFrom = process.env.CHARTS_IMAGE_URLS_FILE || '/var/www/charts-lk-uploads/urls.txt';
const imageUrls = fs.readFileSync(readFrom, 'utf-8')
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);


async function downloadImage(url) {
    try {
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'arraybuffer'
        });
        return response.data;
    } catch (error) {
        console.error('Failed to download:', url);
        return null;
    }
}

async function downloadAllAndZip() {
    const zip = new AdmZip();
    const outputPath = process.env.CHARTS_IMAGE_ZIP_DIR || '/var/www/charts-lk-uploads/images.zip';

    for (let i = 0; i < imageUrls.length; i++) {
        const url = imageUrls[i];
        console.log(`Downloading image ${i + 1} of ${imageUrls.length}`);

        const imageData = await downloadImage(url);
        if (imageData) {
            let ext = path.extname(url).split('?')[0];
            if (!ext) ext = '.jpg';

            // Get file name from token in URL
            const match = url.match(/token=([a-zA-Z0-9\-]+)/);
            const fileName = match ? match[1] + ext : `image_${i + 1}${ext}`;

            zip.addFile(fileName, imageData);
            zip.writeZip(outputPath); // Write after each image
        }
    }

    console.log('Done! All images saved to zip file:', outputPath);
}

downloadAllAndZip();
