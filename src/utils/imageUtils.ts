export function getImageSrc(image: File | string | null | undefined): string | null {
    if (!image) return null;
    if (typeof image === 'string') return image;
    return URL.createObjectURL(image);
}