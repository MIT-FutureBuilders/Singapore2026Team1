// Image compression targeting 200-350KB while preserving useful detail

export async function compressImage(blob, targetSizeKB = 300, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    
    img.onload = async () => {
      URL.revokeObjectURL(url);
      
      // Calculate dimensions (maintain aspect ratio, cap at maxWidth)
      let width = img.width;
      let height = img.height;
      
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      
      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      
      // Try different quality levels to hit target size
      const targetBytes = targetSizeKB * 1024;
      const minBytes = 200 * 1024;
      const maxBytes = 350 * 1024;
      
      let quality = 0.85;
      let result = null;
      
      for (let attempt = 0; attempt < 8; attempt++) {
        result = await new Promise(res => {
          canvas.toBlob(res, 'image/jpeg', quality);
        });
        
        if (!result) {
          reject(new Error('Compression failed'));
          return;
        }
        
        const size = result.size;
        
        // Check if within acceptable range
        if (size >= minBytes && size <= maxBytes) {
          break;
        }
        
        // Adjust quality
        if (size > maxBytes) {
          quality -= 0.1;
          if (quality < 0.3) quality = 0.3;
        } else if (size < minBytes && quality < 0.95) {
          quality += 0.05;
        } else {
          break; // Can't improve further
        }
      }
      
      resolve(result);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
}

// Convert file/blob to data URL for preview
export function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Get formatted file size
export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}
