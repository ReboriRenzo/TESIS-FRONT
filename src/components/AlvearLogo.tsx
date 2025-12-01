"use client";

export default function AlvearLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`}>
      {/* Logo AA - A roja y A blanca/negra estilizadas */}
      <div className="relative flex items-center">
        {/* A roja con efecto de movimiento */}
        <span 
          className="text-red-600 font-black text-4xl relative z-10"
          style={{
            fontFamily: 'Arial, sans-serif',
            fontWeight: 900,
            transform: 'skewX(-12deg)',
            display: 'inline-block',
            marginRight: '-6px',
            textShadow: '0 0 2px rgba(220, 38, 38, 0.5)',
            letterSpacing: '-2px'
          }}
        >
          A
        </span>
        {/* A blanca en modo oscuro, negra en modo claro */}
        <span 
          className="dark:text-white text-gray-900 font-black text-4xl relative z-10"
          style={{
            fontFamily: 'Arial, sans-serif',
            fontWeight: 900,
            transform: 'skewX(-12deg)',
            display: 'inline-block',
            textShadow: '0 0 2px rgba(0, 0, 0, 0.1)',
            letterSpacing: '-2px'
          }}
        >
          A
        </span>
      </div>
    </div>
  );
}

