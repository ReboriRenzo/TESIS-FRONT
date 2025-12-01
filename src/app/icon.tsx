import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Alvear Automotores'
export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 20,
          background: 'white',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, -apple-system',
          fontWeight: 900,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              color: '#dc2626',
              transform: 'skewX(-12deg)',
              display: 'inline-block',
              marginRight: '-3px',
              letterSpacing: '-1px',
            }}
          >
            A
          </span>
          <span
            style={{
              color: '#111827',
              transform: 'skewX(-12deg)',
              display: 'inline-block',
              letterSpacing: '-1px',
            }}
          >
            A
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}

