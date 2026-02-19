import React from 'react'
import Skeleton from './Skeleton'

export default function ListingCardSkeleton() {
    return (
        <div className="card h-full flex flex-col">
            {/* Image Skeleton */}
            <Skeleton className="w-full aspect-[16/10]" />

            <div className="p-4 flex flex-col flex-1 gap-3">
                {/* Title & Price */}
                <div className="flex justify-between items-start gap-4">
                    <Skeleton className="h-6 w-2/3" />
                    <Skeleton className="h-6 w-1/4" />
                </div>

                {/* Subtitle/Details */}
                <Skeleton className="h-4 w-1/2" />

                {/* Chips/Specs */}
                <div className="flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-16 rounded-full" />
                </div>

                <div className="mt-auto pt-3 border-t border-border flex justify-between items-center">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-24 rounded-md" />
                </div>
            </div>
        </div>
    )
}
