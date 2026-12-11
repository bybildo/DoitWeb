export function getImageSrc(image: File | string | null | undefined): string | null {
    if (!image) return null;
    if (typeof image === 'string') return image;
    return URL.createObjectURL(image);
}

export const isValidImageUrl = (url: string): Promise<boolean> => {
    return new Promise((resolve) => {
        try {
            const parsed = new URL(url);
            if (!["http:", "https:"].includes(parsed.protocol)) return resolve(false);
        } catch {
            return resolve(false);
        }

        const img = new Image();
        const timer = setTimeout(() => {
            img.src = "";
            resolve(false);
        }, 4000);

        img.onload = () => {
            clearTimeout(timer);
            resolve(img.naturalWidth > 0 && img.naturalHeight > 0);
        };

        img.onerror = () => {
            clearTimeout(timer);
            resolve(false);
        };

        img.src = url;
    });
};