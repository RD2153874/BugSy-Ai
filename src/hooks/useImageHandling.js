import { useState, useRef, useCallback } from 'react';
import { ImageCompressor } from '../utils/imageCompression';

export function useImageHandling(showToast) {
  const [selectedImages, setSelectedImages] = useState([]);
  const [isCompressingImages, setIsCompressingImages] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = useCallback(async (e) => {
    const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
    
    if (files.length === 0) return;

    setIsCompressingImages(true);
    showToast(`Compressing ${files.length} image(s)...`, 'success');

    try {
      const compressionResults = await ImageCompressor.compressMultiple(files);
      
      for (const result of compressionResults) {
        if (result.success) {
          const { file, result: compressionData } = result;
          const imageData = {
            id: Date.now() + Math.random(),
            file: file,
            preview: compressionData.compressedDataUrl,
            data: compressionData.compressedData,
            mimeType: compressionData.mimeType,
            originalSize: compressionData.originalSize,
            compressedSize: compressionData.compressedSize,
            compressionRatio: compressionData.compressionRatio,
            dimensions: compressionData.dimensions,
            originalDimensions: compressionData.originalDimensions,
            isCompressed: true
          };
          
          setSelectedImages(prev => [...prev, imageData]);
          
          console.log(`Image compressed: ${compressionData.originalSize}KB → ${compressionData.compressedSize}KB (${compressionData.compressionRatio}% reduction)`);
        } else {
          console.error(`Failed to compress ${result.file.name}:`, result.error);
          showToast(`Failed to compress ${result.file.name}`, 'error');
        }
      }

      // Show compression summary
      const totalOriginal = compressionResults.reduce((sum, r) => sum + (r.success ? r.result.originalSize : 0), 0);
      const totalCompressed = compressionResults.reduce((sum, r) => sum + (r.success ? r.result.compressedSize : 0), 0);
      const overallRatio = totalOriginal > 0 ? ((totalOriginal - totalCompressed) / totalOriginal * 100).toFixed(1) : 0;
      
      showToast(`Images compressed: ${totalOriginal}KB → ${totalCompressed}KB (${overallRatio}% smaller)`, 'success');
      
    } catch (error) {
      console.error('Image compression error:', error);
      showToast('Image compression failed', 'error');
    } finally {
      setIsCompressingImages(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [showToast]);

  const removeImage = useCallback((imageId) => {
    setSelectedImages(prev => prev.filter(img => img.id !== imageId));
  }, []);

  const triggerImageUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const clearImages = useCallback(() => {
    setSelectedImages([]);
  }, []);

  return {
    selectedImages,
    isCompressingImages,
    fileInputRef,
    handleImageUpload,
    removeImage,
    triggerImageUpload,
    clearImages
  };
} 