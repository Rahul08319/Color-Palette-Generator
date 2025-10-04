import { FilterType } from '../types';

export const applyFilterAndGetBase64 = (
    file: File,
    filter: FilterType
): Promise<{ base64: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (readerEvent) => {
            const image = new Image();
            image.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context.'));
                }

                canvas.width = image.width;
                canvas.height = image.height;

                const filterCss: { [key in FilterType]: string } = {
                    none: 'none',
                    grayscale: 'grayscale(100%)',
                    sepia: 'sepia(100%)',
                    invert: 'invert(100%)',
                };

                ctx.filter = filterCss[filter];
                ctx.drawImage(image, 0, 0);

                const mimeType = 'image/jpeg';
                const dataUrl = canvas.toDataURL(mimeType, 0.9);
                const base64 = dataUrl.split(',')[1];
                
                if (base64) {
                    resolve({ base64, mimeType });
                } else {
                    reject(new Error('Failed to convert canvas to base64.'));
                }
            };
            image.onerror = (error) => reject(error);
            image.src = readerEvent.target?.result as string;
        };
        reader.onerror = (error) => reject(error);
    });
};