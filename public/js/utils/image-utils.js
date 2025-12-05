/**
 * Image Utilities
 * Helper functions for image handling
 */

export const readImageAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('Invalid file type. Please provide an image.'));
            return;
        }

        const reader = new FileReader();
        
        reader.onload = (e) => {
            resolve({
                data: e.target.result,
                name: file.name,
                type: file.type,
                size: file.size
            });
        };
        
        reader.onerror = (e) => reject(new Error('Error reading file'));
        
        reader.readAsDataURL(file);
    });
};

export const resizeImage = (dataUrl, maxWidth = 800) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            if (width > maxWidth) {
                height = (height * maxWidth) / width;
                width = maxWidth;
            }
            
            canvas.width = width;
            canvas.height = height;
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = dataUrl;
    });
};
