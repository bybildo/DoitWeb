import React, { useState, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';
import { toCanvas } from 'html-to-image';

type Props = {
    className?: string;
};

interface MeshCoverProps extends Props {
    minHeight?: string;
    renderPreview?: boolean;
}

export interface LessonMeshCoverHandle {
    exportToWebp: () => Promise<File | null>;
}

interface MeshConfig {
    base: string;
    gradients: string[];
}


const EXPORT_WIDTH = 1280;
const EXPORT_HEIGHT = 720;

export const LessonMeshCover = forwardRef<LessonMeshCoverHandle, MeshCoverProps>(
    ({ className = "", renderPreview = true }, ref) => {
        const [mesh, setMesh] = useState<MeshConfig>(generateRandomMesh());
        const exportCoverRef = useRef<HTMLDivElement | null>(null);

        function handleGenerateNext() {
            setMesh(generateRandomMesh());
        }

        const exportToWebp = useCallback(async (): Promise<File | null> => {
            if (exportCoverRef.current === null) return null;

            try {
                const canvas = await toCanvas(exportCoverRef.current, {
                    cacheBust: true,
                    width: EXPORT_WIDTH,
                    height: EXPORT_HEIGHT,
                    pixelRatio: 1,
                    skipFonts: true,
                });

                return await new Promise<File | null>((resolve, reject) => {
                    canvas.toBlob((blob) => {
                        if (blob) {
                            const file = new File([blob], 'lesson-cover.webp', { type: 'image/webp' });
                            resolve(file);
                        } else {
                            reject(new Error('Failed to create Blob from Canvas'));
                        }
                    }, 'image/webp', 0.90);
                });
            } catch (err) {
                console.error('Error exporting image', err);
                return null;
            }
        }, []);

        useImperativeHandle(ref, () => ({ exportToWebp }), [exportToWebp]);

        const meshStyle: React.CSSProperties = {
            backgroundColor: mesh.base,
            backgroundImage: mesh.gradients.join(', '),
            width: '100%',
            height: '100%',
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
        };

        const noiseOverlayStyle: React.CSSProperties = {
            position: 'absolute',
            inset: 0,
            backgroundRepeat: 'repeat',
            opacity: 0.35,
            mixBlendMode: 'overlay',
            pointerEvents: 'none',
        };

        const grainDarkenStyle: React.CSSProperties = {
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(120% 120% at 50% 100%, transparent 40%, rgba(0,0,0,0.18) 100%)',
            pointerEvents: 'none',
        };

        return (
            <>
                {renderPreview && (
                    <div
                        className={className}
                        onClick={handleGenerateNext}
                        style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '1.6cqw',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            transition: 'background 0.5s ease',
                        }}
                    >
                        <div style={meshStyle}>
                            <div style={noiseOverlayStyle} />
                            <div style={grainDarkenStyle} />
                        </div>
                    </div>
                )}

                <div
                    style={{
                        position: 'absolute',
                        left: '-9999px',
                        top: '-9999px',
                        width: `${EXPORT_WIDTH}px`,
                        height: `${EXPORT_HEIGHT}px`,
                        pointerEvents: 'none',
                    }}
                >
                    <div ref={exportCoverRef} style={meshStyle}>
                        <div style={noiseOverlayStyle} />
                        <div style={grainDarkenStyle} />
                    </div>
                </div>
            </>
        );
    }
);

LessonMeshCover.displayName = 'LessonMeshCover';

const getRandomInt = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

const pick = <T,>(arr: T[]): T => arr[getRandomInt(0, arr.length - 1)];

const jitter = (base: number, range: number): number => {
    return Math.max(0, Math.min(100, base + getRandomInt(-range, range)));
};

type SchemeFn = (hue: number) => number[];

const SCHEMES: SchemeFn[] = [
    (h) => [h, h + 25, h + 50, h - 25, h - 50],
    (h) => [h, h + 180, h + 160, h + 200, h + 15],
    (h) => [h, h + 120, h + 240, h + 130, h - 20],
    (h) => [h, h + 150, h + 210, h + 20, h - 15],
];

const generateRandomMesh = (): MeshConfig => {
    const baseHue = getRandomInt(0, 360);
    const scheme = pick(SCHEMES);
    const hues = scheme(baseHue).map((h) => ((h % 360) + 360) % 360);

    const satBase = getRandomInt(65, 92);
    const lightBase = getRandomInt(52, 68);

    const colorAt = (i: number, satJ = 10, lightJ = 8) =>
        `hsl(${hues[i]}, ${jitter(satBase, satJ)}%, ${jitter(lightBase, lightJ)}%)`;

    type Point = { x: number; y: number; color: string; size: number };

    const points: Point[] = [
        { x: jitter(0, 15), y: jitter(0, 15), color: colorAt(0), size: getRandomInt(50, 75) },
        { x: jitter(100, 15), y: jitter(0, 15), color: colorAt(1), size: getRandomInt(50, 75) },
        { x: jitter(100, 15), y: jitter(100, 15), color: colorAt(2), size: getRandomInt(50, 75) },
        { x: jitter(0, 15), y: jitter(100, 15), color: colorAt(3), size: getRandomInt(50, 75) },
        { x: jitter(50, 25), y: jitter(50, 25), color: colorAt(4, 15, 12), size: getRandomInt(40, 65) },
    ];

    const gradients = points.map(
        (p) => `radial-gradient(at ${p.x}% ${p.y}%, ${p.color} 0px, transparent ${p.size}%)`
    );

    return {
        base: `hsl(${hues[0]}, ${satBase}%, ${lightBase}%)`,
        gradients,
    };
};