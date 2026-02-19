import React from 'react'

export default function Skeleton({
    className = '',
    variant = 'rect', // rect, circle, text
    width,
    height
}) {
    const style = {
        width,
        height,
        borderRadius: variant === 'circle' ? '50%' : undefined,
    }

    return (
        <div
            className={`skeleton ${className}`}
            style={style}
        />
    )
}
