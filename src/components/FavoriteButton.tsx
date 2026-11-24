import { useFavoriteUpdate } from '@hooks/LessonsQueryHooks';
import React from 'react';
import StarIcon from './icons/star';

interface FavoriteProps {
    lessonId: string;
    isFavorite: boolean;
    setIsFavorite: (value: boolean) => void;
    className?: string;
}

export default function FavoriteButton({ lessonId, isFavorite, setIsFavorite, className = "" }: FavoriteProps) {
    const { mutateAsync: updateFavorite, isPending: updateFavoriteIsPending } = useFavoriteUpdate(lessonId);

    const handleToggle = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (updateFavoriteIsPending) return;

        const newState = !isFavorite;
        
        setIsFavorite(newState);

        try {
            await updateFavorite({ materialId: lessonId, isFavorite: newState });
        } catch (error) {
            setIsFavorite(!newState);
            console.error("Failed to update favorite status", error);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={updateFavoriteIsPending}
            className={`text-yellow-400 flex items-center justify-center ${className}`}>
            <StarIcon className={`w-full h-full ${isFavorite ? 'fill-yellow-400' : 'fill-transparent group-hover:fill-yellow-400/20'}`} />
        </button>
    );
}