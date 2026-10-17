import type { ShortCollectionResponse } from "@api/dtos"
import CollectionOnList from "./CollectionOnList"

type Props = {
    className?: string
    title: string
    collectionsList: ShortCollectionResponse[] | undefined
}

export default function CollectionList({ className = "", collectionsList, title }: Props) {
    return (
        <div className={`text-text text-home-title flex flex-col gap-homeGap-medium ${className}`}>
            {collectionsList && title && <p>{title}</p>}
            <div className="overflow-x-auto scrollbar-hide">
                <div className="flex flex-row gap-homeGap-medium flex-nowrap p-2">
                    {collectionsList?.map((collection, index) => (
                        <CollectionOnList key={index} collection={collection} />
                    ))}
                </div>
            </div>
        </div>
    )
}   