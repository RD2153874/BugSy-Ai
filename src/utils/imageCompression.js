// Image compression utility for Claude Kitchen
export class ImageCompressor {
    /**
     * Compress an image file using Canvas API
     * @param {File} file - The image file to compress
     * @param {Object} options - Compression options
     * @returns {Promise<Object>} - Compressed image data
     */
    static async compressImage(file, options = {}) {
        const {
            maxWidth = 800,           // Max width in pixels
            maxHeight = 600,          // Max height in pixels
            quality = 0.75,           // JPEG quality (0.1 to 1.0)
            outputFormat = 'image/jpeg', // Output format
            maintainAspectRatio = true
        } = options;

        return new Promise((resolve, reject) => {
            // Create file reader
            const reader = new FileReader();
            
            reader.onload = (event) => {
                // Create image element
                const img = new Image();
                
                img.onload = () => {
                    try {
                        // Calculate new dimensions
                        const { width, height } = this.calculateDimensions(
                            img.width, 
                            img.height, 
                            maxWidth, 
                            maxHeight, 
                            maintainAspectRatio
                        );

                        // Create canvas
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        
                        canvas.width = width;
                        canvas.height = height;

                        // Enable image smoothing for better quality
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';

                        // Draw and compress
                        ctx.drawImage(img, 0, 0, width, height);
                        
                        // Convert to compressed data URL
                        const compressedDataUrl = canvas.toDataURL(outputFormat, quality);
                        
                        // Calculate compression stats
                        const originalSize = event.target.result.length;
                        const compressedSize = compressedDataUrl.length;
                        const compressionRatio = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);

                        resolve({
                            compressedDataUrl,
                            compressedData: compressedDataUrl.split(',')[1], // Base64 without prefix
                            originalSize: Math.round(originalSize / 1024), // KB
                            compressedSize: Math.round(compressedSize / 1024), // KB
                            compressionRatio: parseFloat(compressionRatio),
                            dimensions: { width, height },
                            originalDimensions: { width: img.width, height: img.height },
                            mimeType: outputFormat
                        });
                    } catch (error) {
                        reject(new Error(`Compression failed: ${error.message}`));
                    }
                };
                
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = event.target.result;
            };
            
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }

    /**
     * Calculate optimal dimensions maintaining aspect ratio
     */
    static calculateDimensions(originalWidth, originalHeight, maxWidth, maxHeight, maintainAspectRatio) {
        if (!maintainAspectRatio) {
            return { width: maxWidth, height: maxHeight };
        }

        // If image is already smaller, don't upscale
        if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
            return { width: originalWidth, height: originalHeight };
        }

        // Calculate aspect ratio
        const aspectRatio = originalWidth / originalHeight;

        let width = maxWidth;
        let height = maxWidth / aspectRatio;

        // If height exceeds max, recalculate based on height
        if (height > maxHeight) {
            height = maxHeight;
            width = maxHeight * aspectRatio;
        }

        return { 
            width: Math.round(width), 
            height: Math.round(height) 
        };
    }

    /**
     * Get optimal compression settings based on image size
     */
    static getOptimalSettings(fileSize) {
        const sizeMB = fileSize / (1024 * 1024);
        
        if (sizeMB > 5) {
            // Very large images - aggressive compression
            return {
                maxWidth: 600,
                maxHeight: 450,
                quality: 0.6,
                outputFormat: 'image/jpeg'
            };
        } else if (sizeMB > 2) {
            // Large images - moderate compression
            return {
                maxWidth: 800,
                maxHeight: 600,
                quality: 0.7,
                outputFormat: 'image/jpeg'
            };
        } else {
            // Smaller images - light compression
            return {
                maxWidth: 1000,
                maxHeight: 750,
                quality: 0.8,
                outputFormat: 'image/jpeg'
            };
        }
    }

    /**
     * Batch compress multiple images
     */
    static async compressMultiple(files, options = {}) {
        const results = [];
        
        for (const file of files) {
            try {
                const optimalSettings = this.getOptimalSettings(file.size);
                const finalOptions = { ...optimalSettings, ...options };
                const result = await this.compressImage(file, finalOptions);
                results.push({ success: true, file, result });
            } catch (error) {
                results.push({ success: false, file, error: error.message });
            }
        }
        
        return results;
    }
} 