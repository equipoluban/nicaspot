const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

async function testUpload() {
    const apiKey = process.env.IMGBB_API_KEY;
    if (!apiKey) {
        console.error("No API key");
        return;
    }
    
    // Create a 1x1 pixel base64 image
    const base64Image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
    
    const form = new FormData();
    form.append('image', base64Image);

    try {
        const response = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, form, {
            headers: form.getHeaders()
        });
        void("Success!");
        void(response.data);
    } catch (err) {
        console.error("Failed!");
        console.error(err.response ? err.response.data : err.message);
    }
}

testUpload();
