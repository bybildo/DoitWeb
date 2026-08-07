import type { UploadImageRequest, UploadImageResponse } from "./dtos";

export const UploadCardsImages = async (data: UploadImageRequest[]): Promise<UploadImageResponse[]> => {
    const formData = new FormData();

    data.forEach((item, index) => {
        formData.append(`requests[${index}].Key`, item.key);
        formData.append(`requests[${index}].File`, item.file);
        formData.append(`requests[${index}].Name`, item.name);
    });//змінити

    const response = await fetch('/api/images/uploadCardsImages', { 
        method: 'POST',
        credentials: 'include',
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Error uploading image: ${response.statusText}`);
    }

    return await response.json();
};