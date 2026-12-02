import type { CSSProperties } from 'react'

/** Inline style object that also accepts CSS custom properties (`--name`). */
export type CSSVars = CSSProperties & { [key: `--${string}`]: string | number | undefined }
