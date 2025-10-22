
const key="cc04034d-34c1-4846-9138-3a0e35fccaf3";
const inputText =document.getElementById("input");
const imageElement = document.getElementById('image');
const image =document.getElementById("image");
const GenBtn =document.getElementById("btn");
const svg = document.getElementById("svg");
const load =document.getElementById("loading");
const ResetBtn =document.getElementById("reset");
const downloadBtn =document.getElementById("download");
const shareBtn = document.getElementById("share");
const toggleBtn=document.getElementById("dark-mode-toggle");
const resizeBtn=document.getElementById('resize-button');
const customWidthInput=document.getElementById('custom-width');
const customHeightInput=document.getElementById('custom-height');
const resizeCanvas=document.getElementById('resize-canvas');
const resizeCtx = resizeCanvas.getContext('2d');

const styleSelector = document.getElementById('styleSelector');
const applyStyleBtn = document.getElementById('applyStyleBtn');
let originalImageSrc = "";
let resizedImageURL = '';
async function loadImageToCanvas(src) {
    const response = await fetch(src, { mode: "cors" });
    const blob = await response.blob();
    const imgURL = URL.createObjectURL(blob);
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.src = imgURL;
    });
} 

function storeImageHistory(imageBlob, prompt) {
    let history = JSON.parse(localStorage.getItem("imageHistory")) || [];
	const reader = new FileReader();
    reader.onloadend = () => {
        const dataUrl = reader.result;
        history.push({ imageUrl:dataUrl, prompt });
    localStorage.setItem("imageHistory", JSON.stringify(history));
    updateHistoryDisplay(); 
};
    reader.readAsDataURL(imageBlob);
}
function updateHistoryDisplay() {
    const historyList = document.getElementById("history-list");
    const history = JSON.parse(localStorage.getItem("imageHistory")) || [];
    historyList.innerHTML = ''; 

    history.forEach((item ,index) => {
		const historyItem = document.createElement("div");
        historyItem.classList.add("history-item");

        const imgElement = document.createElement("img");
        imgElement.src = item.imageUrl;
        imgElement.alt = item.prompt;
        imgElement.classList.add("history-image");
        imgElement.onclick = () => displayImage(item.imageUrl); 

		const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.classList.add("delete-button");
        deleteButton.onclick = () => deleteImage(index); 
		deleteButton.innerHTML = `
		Delete
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" class="delete-icon">
            <path d="M5.5 5.5A.5.5 0 0 1 6 5h4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5v-7zM4.118 4.5H11.88a.5.5 0 0 1 .479.604l-.813 4.86a.5.5 0 0 1-.478.396h-5.158a.5.5 0 0 1-.478-.396l-.813-4.86a.5.5 0 0 1 .479-.604z"/>
            <path fill-rule="evenodd" d="M5.5 1.5A1.51.5 0 0 1 7 0h2a1.5 1.5 0 0 1 1.5 1.5H13a2 2 0 0 1 2 2v1H1V3a2 2 0 0 1 2-2h1.5zm1.5 0A.5.5 0 0 0 6 1v1h4V1a.5.5 0 0 0-.5-.5H7z"/>
        </svg>
        `;

		historyItem.appendChild(imgElement);
        historyItem.appendChild(deleteButton);
        historyList.appendChild(historyItem);
    });
}
function displayImage(imageUrl) {
    const mainImage = document.getElementById("image");
    mainImage.src = imageUrl;
	mainImage.style.display = "block";
	svg.style.display="none";

	const downloadBtn = document.getElementById("download");
    downloadBtn.onclick = () => {
        download(imageUrl);
    };
}
function deleteImage(index) {
    let history = JSON.parse(localStorage.getItem("imageHistory")) || [];
    history.splice(index, 1); 
    localStorage.setItem("imageHistory", JSON.stringify(history));
    updateHistoryDisplay(); 
}

async function generateImage() {
    const text = document.getElementById('textInput').value;
    const imageContainer = document.getElementById('imageContainer');
    imageContainer.innerHTML = "Generating...";

    const response = await fetch("https://api.deepai.org/api/text2img", {
      method: "POST",
      headers: {
        "Api-Key": "YOUR_DEEPAI_API_KEY", // replace with your key
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: text=`${encodeURIComponent(text)}`
    });

    const data = await response.json();
    if (data.output_url) {
      imageContainer.innerHTML = `<img src="${data.output_url}" alt="Generated Image" />`;
    } else {
      imageContainer.innerHTML = "Something went wrong!";
    }
  }

  async function generate() {
    load.style.display = "block";
    const text = document.getElementById('input').value;
    try {
        const response = await fetch("https://api.deepai.org/api/text2img", {
            method: "POST",
            headers: {
                "Api-Key": key,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: `text=${encodeURIComponent(text)}`
        });

        const data = await response.json();
        if (data.output_url) {
            image.src = data.output_url;
            image.style.display = "block";
            load.style.display = "none";
            originalImageSrc = data.output_url;
            storeImageHistory(await fetchBlob(data.output_url), text);
            downloadBtn.addEventListener("click", () => {
                download(data.output_url);
            });
        } else {
            throw new Error("API did not return image");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        load.style.display = "none";
    }
}

async function fetchBlob(url) {
    const res = await fetch(url);
    return await res.blob();
}

const cloudName = "do4a6nbnx";
const uploadPreset="uploadImage";
async function uploadImage(imageBlob){
	const formData=new FormData();
	formData.append("file",imageBlob);
	formData.append("upload_preset",uploadPreset);
	formData.append("cloud_name",cloudName);
	const response =await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,{
		method:"POST",
		body:formData,
	});
	if (!response.ok) throw new Error("Failed to upload image.");
    const data = await response.json();
    return data.secure_url;
}
function download(objectUrl){
	fetch(objectUrl).then(res=>res.blob())
	.then(file=>{
		let a= document.createElement("a");
		a.href=URL.createObjectURL(file);
        a.download = new Date().getTime();
		a.click();
	})
	.catch(()=>("Failed Download"));
}
GenBtn.addEventListener("click",()=>{
    generate();
	svg.style.display="none";
});
inputText.addEventListener("keydown",(e)=>{
   if(e.key=="Enter"){
	generate();
	svg.style.display="none";
   }
});
ResetBtn.addEventListener("click",()=>{
	inputText.value=""
	window.location.reload();
});
shareBtn.addEventListener("click", async () => {
    const mainImageUrl = imageElement.src;

    if (!mainImageUrl) {
        alert("No image to share!");
        return;
    }

    try {
        const response = await fetch(mainImageUrl);
        const imageBlob = await response.blob();

        const file = new File([imageBlob], "ai-generated-image.png", {
            type: imageBlob.type
        });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: "AI Text-to-Image Generator",
                text: "Here's something I generated with AI!",
                files: [file]
            });
            console.log("Image shared successfully!");
        } else {
            alert("Your browser doesn't support image file sharing. Falling back to link.");
            const uploadedUrl = await uploadImage(imageBlob);
            await navigator.share({
                title: "AI Text-to-Image Generator",
                text: "Check out this image I generated!",
                url: uploadedUrl,
            });
        }
    } catch (err) {
        console.error("Error sharing image:", err);
        alert("Image sharing failed. Try again or use a supported browser.");
    }
});

function displayShareOptions(imageUrl){
	const shareOptions=`
	<div class="share-options">
	    <p>Share via:</p>
	    <a href="mailto:?subject=Generated Image&body=Check out this image: ${imageUrl}" target="_blank">Email</a>
        <a href="https://wa.me/?text=Check out this image: ${imageUrl}" target="_blank">WhatsApp</a>
        <a href="https://twitter.com/intent/tweet?url=${imageUrl}&text=Check out this image!" target="_blank">Twitter</a>
        <button onclick="copyLink('${imageUrl}')">Copy Link</button>
    </div>
	`;
	document.body.insertAdjacentHTML("beforeend", shareOptions);
}
function copyLink(imageUrl){
	navigator.clipboard.writeText(imageUrl).then(()=>{
		alert("Image link copied to Clipboard!!")
	});
}

toggleBtn.addEventListener("click",()=>{
    document.body.classList.toggle("dark-mode");
    document.body.classList.toggle("light-mode");
    const isDarkMode=document.body.classList.contains("dark-mode");
    toggleBtn.textContent=isDarkMode ? "Switch to Light Mode" : "Switch to Drak Mode";
    localStorage.setItem("theme",isDarkMode?"dark":"light");
});
window.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");
        toggleBtn.textContent = "Switch to Light Mode";
    } else {
        document.body.classList.add("light-mode");
        document.body.classList.remove("dark-mode");
        toggleBtn.textContent = "Switch to Dark Mode";
    }
});

resizeCanvas.willReadFrequently =true;
resizeBtn.addEventListener('click', () => {
    (async () => {
        let customWidth = parseInt(customWidthInput.value, 10);
        let customHeight = parseInt(customHeightInput.value, 10);
        
        if (customWidth < 100 || customHeight < 100) {
            alert('Width and Height must be at least 100px for resizing.');
            return; 
        }
        if (!customWidth || !customHeight || customWidth <= 0 || customHeight <= 0) {
            alert("Please enter a valid width and height");
            return;
        }
        if (!imageElement.src) {
            alert("Please enter an image first!");
            return;
        }

        const img = await loadImageToCanvas(imageElement.src);

        const upscaleFactor = 2; 
        resizeCanvas.width = customWidth * upscaleFactor;
        resizeCanvas.height = customHeight * upscaleFactor;
        resizeCtx.clearRect(0, 0, resizeCanvas.width, resizeCanvas.height);
        resizeCtx.drawImage(img, 0, 0, resizeCanvas.width, resizeCanvas.height);

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = customWidth;
        finalCanvas.height = customHeight;
        const finalCtx = finalCanvas.getContext('2d');
        finalCtx.imageSmoothingEnabled = true;
        finalCtx.imageSmoothingQuality = 'high';
        finalCtx.drawImage(resizeCanvas, 0, 0, customWidth, customHeight);
        applySharpening(finalCtx, customWidth, customHeight);

        finalCanvas.toBlob((blob) => {
            resizedImageURL = URL.createObjectURL(blob);
            imageElement.src = resizedImageURL;
        }, 'image/png');

        alert("Image resized and sharpened successfully!");
    })();
    });

function applySharpening(ctx, width, height) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const sharpenKernel = [
        0, -1,  0,
        -1,  5, -1,
         0, -1,  0
    ];
    const side = Math.sqrt(sharpenKernel.length);
    const halfSide = Math.floor(side / 2);

    const output = ctx.createImageData(width, height);
    const outputData = output.data;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0;
            for (let ky = 0; ky < side; ky++) {
                for (let kx = 0; kx < side; kx++) {
                    const px = Math.min(width - 1, Math.max(0, x + kx - halfSide));
                    const py = Math.min(height - 1, Math.max(0, y + ky - halfSide));
                    const offset = (py * width + px) * 4;
                    const weight = sharpenKernel[ky * side + kx];

                    r += data[offset] * weight;
                    g += data[offset + 1] * weight;
                    b += data[offset + 2] * weight;
                }
            }

            const destOffset = (y * width + x) * 4;
            outputData[destOffset] = Math.min(255, Math.max(0, r));
            outputData[destOffset + 1] = Math.min(255, Math.max(0, g));
            outputData[destOffset + 2] = Math.min(255, Math.max(0, b));
            outputData[destOffset + 3] = data[destOffset + 3]; 
        }
    }
    ctx.putImageData(output, 0, 0);
}
downloadBtn.addEventListener('click', () => {
    if (resizedImageURL) {
        download(resizedImageURL);
    } else {
        download(imageElement.src);
    }
});
let originalImageData = "";
let originalImgObject = null;
applyStyleBtn.addEventListener('click', async () => {
    const selectedStyle = styleSelector.value;
    if (!originalImageSrc) {
        alert("Please generate the image first!!");
        return;
    }

    const img = await loadImageToCanvas(originalImageSrc); // ✅ Use safe loader

    const originalWidth = img.width;
    const originalHeight = img.height;
    const customWidth = parseInt(customWidthInput.value, 10) || originalWidth;
    const customHeight = parseInt(customHeightInput.value, 10) || originalHeight;

    resizeCanvas.width = customWidth;
    resizeCanvas.height = customHeight;
    resizeCtx.clearRect(0, 0, resizeCanvas.width, resizeCanvas.height);

    switch (selectedStyle) {
        case 'original':
            resizeCanvas.width = originalWidth;
            resizeCanvas.height = originalHeight;
            resizeCtx.drawImage(img, 0, 0, originalWidth, originalHeight);
            break;
        case 'photorealistic':
            applyPhotorealisticStyle(resizeCtx, img);
            break;
        case 'cartoon':
            applyCartoonStyle(resizeCtx, img);
            break;
        case 'oilPainting':
            applyOilPaintingStyle(resizeCtx, img);
            break;
        case 'sketch':
            applySketchStyle(resizeCtx, img);
            break;
        case 'watercolor':
            applyWatercolorStyle(resizeCtx, img);
            break;
        case 'popArt':
            applyPopartStyle(resizeCtx, img);
            break;
        default:
            alert("Invalid Style Selected!!");
    }

    try {
        imageElement.src = resizeCanvas.toDataURL(); // ✅ Now safe
    } catch (e) {
        console.error("Failed to update styled image:", e);
        alert("Failed to apply style due to browser security restriction.");
    }
});
document.getElementById('download').addEventListener('click', () => {
    if (image.src) {
        downloadImage();
    } else {
        alert("No image to download. Please generate or apply a style first.");
    }
});
function downloadImage() {
    const imageUrl = resizeCanvas.toDataURL();  // Get the styled image from the canvas

    // Create a temporary link to trigger the download
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = 'styled-image.png';  // Set the download filename
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);  // Clean up the link element
}
function applyPhotorealisticStyle(ctx,img){
    resizeCanvas.width = img.width;
    resizeCanvas.height = img.height;
    ctx.drawImage(img, 0, 0, img.width, img.height);
    const imageData=ctx.getImageData(0,0,resizeCanvas.width, resizeCanvas.height);
    const data=imageData.data;
    for(i=0;i<data.length;i+=4){
        data[i]=Math.min(data[i]*1.2,225);
        data[i+1]=Math.min(data[i+1]*1.2,225);
        data[i+2]=Math.min(data[i+2]*1.2,225);
    }
    ctx.putImageData(imageData, 0, 0);
}
function applyCartoonStyle(ctx, img) {
    resizeCanvas.width = img.width;
    resizeCanvas.height = img.height;
    ctx.drawImage(img, 0, 0, img.width, img.height);
    const imageData = ctx.getImageData(0, 0, resizeCanvas.width, resizeCanvas.height);
    posterizeImage(imageData);
    const edgeData = edgeDetection(imageData);
    ctx.putImageData(edgeData, 0, 0);
}
function posterizeImage(imageData) {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.round(data[i] / 64) * 64;     
        data[i + 1] = Math.round(data[i + 1] / 64) * 64; 
        data[i + 2] = Math.round(data[i + 2] / 64) * 64; 
        data[i] = Math.min(data[i] * 1.2, 255);       
        data[i + 1] = Math.min(data[i + 1] * 1.2, 255);
        data[i + 2] = Math.min(data[i + 2] * 1.2, 255); 
    }
}
function edgeDetection(imageData) {
    const width = imageData.width;
    const height = imageData.height;
    const data = imageData.data;
    const edgeData = new Uint8ClampedArray(data);
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const i = (y * width + x) * 4;
            const left = (y * width + (x - 1)) * 4;
            const right = (y * width + (x + 1)) * 4;
            const top = ((y - 1) * width + x) * 4;
            const bottom = ((y + 1) * width + x) * 4;
            const dx = Math.abs(data[left] - data[right]);
            const dy = Math.abs(data[top] - data[bottom]);
            const intensity = Math.sqrt(dx * dx + dy * dy);
            const edgeColor = intensity > 100 ? 0 : 255;
            edgeData[i] = edgeData[i + 1] = edgeData[i + 2] = edgeColor;
            edgeData[i + 3] = 255; 
        }
    }
    for (let i = 0; i < data.length; i += 4) {
        if (edgeData[i] === 0) { 
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = 0;
        }
    }
    return imageData;
}
function applyOilPaintingStyle(ctx, img, radius = 5, intensityLevels = 32) {
    const displayWidth = ctx.canvas.width;
    const displayHeight = ctx.canvas.height;

    // Create an offscreen canvas with larger dimensions
    const largeCanvas = document.createElement("canvas");
    const largeCtx = largeCanvas.getContext("2d");

    const largeWidth = 500; // Larger width for better processing
    const largeHeight = 500;

    largeCanvas.width = largeWidth;
    largeCanvas.height = largeHeight;

    // Draw the image onto the larger canvas
    largeCtx.drawImage(img, 0, 0, largeWidth, largeHeight);

    // Get image data and process it
    const imageData = largeCtx.getImageData(0, 0, largeWidth, largeHeight);
    const data = imageData.data;

    const outputData = new Uint8ClampedArray(data.length);

    const intensityFactor = intensityLevels / 256;

    for (let y = 0; y < largeHeight; y++) {
        for (let x = 0; x < largeWidth; x++) {
            const intensityBins = new Array(intensityLevels).fill(0);
            const rBins = new Array(intensityLevels).fill(0);
            const gBins = new Array(intensityLevels).fill(0);
            const bBins = new Array(intensityLevels).fill(0);

            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;

                    if (nx < 0 || nx >= largeWidth || ny < 0 || ny >= largeHeight) continue;

                    const index = (ny * largeWidth + nx) * 4;
                    const r = data[index];
                    const g = data[index + 1];
                    const b = data[index + 2];

                    const intensity = Math.floor(((r + g + b) / 3) * intensityFactor);
                    intensityBins[intensity]++;
                    rBins[intensity] += r;
                    gBins[intensity] += g;
                    bBins[intensity] += b;
                }
            }

            let maxBin = 0;
            for (let i = 1; i < intensityLevels; i++) {
                if (intensityBins[i] > intensityBins[maxBin]) {
                    maxBin = i;
                }
            }

            const pixelIndex = (y * largeWidth + x) * 4;
            const binCount = intensityBins[maxBin] || 1;
            outputData[pixelIndex] = Math.floor(rBins[maxBin] / binCount);
            outputData[pixelIndex + 1] = Math.floor(gBins[maxBin] / binCount);
            outputData[pixelIndex + 2] = Math.floor(bBins[maxBin] / binCount);
            outputData[pixelIndex + 3] = 255;
        }
    }

    // Apply processed data back to the larger canvas
    const outputImageData = new ImageData(outputData, largeWidth, largeHeight);
    largeCtx.putImageData(outputImageData, 0, 0);

    // Scale down and display on the original canvas
    ctx.drawImage(largeCanvas, 0, 0, largeWidth, largeHeight, 0, 0, displayWidth, displayHeight);
}


function applySketchStyle(ctx, img) {
    const canvas = ctx.canvas;
    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const width = canvas.width;
    const height = canvas.height;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const i = (y * width + x) * 4;

            const grayCurrent = (data[i] + data[i + 1] + data[i + 2]) / 3;
            const grayLeft = (data[((y * width + (x - 1)) * 4)] +
                              data[((y * width + (x - 1)) * 4) + 1] +
                              data[((y * width + (x - 1)) * 4) + 2]) / 3;
            const grayTop = (data[(((y - 1) * width + x) * 4)] +
                             data[(((y - 1) * width + x) * 4) + 1] +
                             data[(((y - 1) * width + x) * 4) + 2]) / 3;

            const edge = Math.sqrt((grayCurrent - grayLeft) ** 2 + (grayCurrent - grayTop) ** 2);

            const intensity = 255 - edge; // Invert for sketch effect
            data[i] = data[i + 1] = data[i + 2] = intensity; // Set grayscale value
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

function applyWatercolorStyle(ctx, img) {
    const canvas = ctx.canvas;
    canvas.width = img.width;
    canvas.height = img.height;

    // Draw the base image with reduced opacity
    ctx.globalAlpha = 0.8;
    ctx.drawImage(img, 0, 0);

    // Add a soft gradient overlay
    ctx.globalAlpha = 0.3; // Lower opacity for the gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, 'rgba(255, 165, 0, 0.3)'); // Orange tint
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)'); // Light white tint
    gradient.addColorStop(1, 'rgba(0, 128, 255, 0.3)'); // Blue tint
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add a blotchy texture for a watercolor effect
    ctx.globalAlpha = 0.2; // Set low opacity for texture
    for (let i = 0; i < 1000; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 20 + 10; // Randomize size of blotches
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // Restore the default alpha
    ctx.globalAlpha = 1.0;
}

function applyPopartStyle(ctx,img){
    const canvas = ctx.canvas;
    resizeCanvas.width = img.width;
    resizeCanvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, resizeCanvas.width, resizeCanvas.height);
    const data = imageData.data;
    const colorLevels = 4;
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.floor(data[i] / (256 / colorLevels)) * (256 / colorLevels);     // Red
        data[i + 1] = Math.floor(data[i + 1] / (256 / colorLevels)) * (256 / colorLevels); // Green
        data[i + 2] = Math.floor(data[i + 2] / (256 / colorLevels)) * (256 / colorLevels); 
    }
    ctx.putImageData(imageData, 0, 0);
    const dotSize = 6; 
    const step = dotSize * 2;
    ctx.globalCompositeOperation = 'multiply';
    
    for (let y = 0; y < resizeCanvas.height; y += step){
        for (let x = 0; x < resizeCanvas.width; x += step) {
            const pixelIndex = (Math.floor(y) * resizeCanvas.width + Math.floor(x)) * 4;
            const brightness = (data[pixelIndex] + data[pixelIndex + 1] + data[pixelIndex + 2]) / 3;
            const radius = (1 - brightness / 255) * (dotSize / 2);
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    ctx.globalCompositeOperation = 'source-over';
}


// async function generateImage() {
//   const text = document.getElementById('textInput').value;
//   const imageContainer = document.getElementById('imageContainer');
//   imageContainer.innerHTML = "Generating...";

//   const response = await fetch("https://api.deepai.org/api/text2img", {
//     method: "POST",
//     headers: {
//       "Api-Key": "cc04034d-34c1-4846-9138-3a0e35fccaf3", // replace with your key
//       "Content-Type": "application/x-www-form-urlencoded"
//     },
//     body: `text=${encodeURIComponent(text)}`
//   });

//   const data = await response.json();
//   if (data.output_url) {
//     imageContainer.innerHTML = `<img src="${data.output_url}" alt="Generated Image" />`;
//   } else {
//     imageContainer.innerHTML = "Something went wrong!";
//   }
// }