

// Reusable Moroccan Zellige Logo - Matching the design.png logo shape and theme
export const ZelligeLogo = ({ className = "w-10 h-10" }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Decorative Star & Chat Bubble combination */}
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Chat bubble tail */}
        <path d="M36 78 L20 92 L25 72 Z" fill="#B85C38" stroke="#B85C38" strokeWidth="2" strokeLinejoin="round"/>
        
        {/* Outer Circular frame with Moroccan geometric motifs */}
        <circle cx="50" cy="46" r="38" fill="#FAF8F5" stroke="#B85C38" strokeWidth="3"/>
        <circle cx="50" cy="46" r="34" stroke="#E59500" strokeWidth="1" strokeDasharray="3 3"/>
        
        {/* 8-pointed star 1 (Orange/Gold) */}
        <path d="M50 14 L60 34 L80 44 L60 54 L50 74 L40 54 L20 44 L40 34 Z" fill="#E59500" opacity="0.9"/>
        
        {/* 8-pointed star 2 (Terracotta/Red, rotated 45deg) */}
        <path d="M29 23 L50 33 L71 23 L61 44 L71 65 L50 55 L29 65 L39 44 Z" fill="#B85C38" opacity="0.85"/>
        
        {/* Inner Octagram star details */}
        <path d="M50 25 L55 38 L68 43 L55 48 L50 61 L45 48 L32 43 L45 38 Z" fill="#2D3142" opacity="0.8"/>
        
        {/* Center blue core */}
        <circle cx="50" cy="46" r="7" fill="#4A7C59" stroke="#FAF8F5" strokeWidth="1"/>
      </svg>
    </div>
  );
};

// Zellige Border for Card headers/footers
export const ZelligeBorder = ({ className = "h-3 w-full" }) => {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M20 0 L40 20 L20 40 L0 20 Z' fill='none' stroke='%23B85C38' stroke-width='1.5'/%3E%3Cpath d='M20 10 L30 20 L20 30 L10 20 Z' fill='%23FAF8F5' stroke='%23E59500' stroke-width='1'/%3E%3Ccircle cx='20' cy='20' r='3' fill='%23B85C38'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat-x',
      backgroundSize: '24px 24px',
      opacity: 0.95
    }} />
  );
};

// Full background subtle zellige tile overlay
export const ZelligeTileOverlay = ({ className = "absolute inset-0 pointer-events-none" }) => {
  return (
    <div className={`${className}`} style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z' fill='none' stroke='%23B85C38' stroke-width='0.4' opacity='0.08'/%3E%3Ccircle cx='30' cy='30' r='8' fill='none' stroke='%23E59500' stroke-width='0.3' opacity='0.1'/%3E%3Cpath d='M0 0 L60 60 M60 0 L0 60' stroke='%23B85C38' stroke-width='0.2' opacity='0.05'/%3E%3C/svg%3E")`,
      backgroundRepeat: 'repeat',
      backgroundSize: '60px 60px'
    }} />
  );
};

// Elegant Corner Ornament SVG
export const ZelligeCornerOrnament = ({ className = "absolute w-24 h-24 pointer-events-none" }) => {
  return (
    <svg viewBox="0 0 100 100" className={`${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0 0 H100 V10 L10 10 V100 H0 Z" fill="#B85C38" opacity="0.15"/>
      <path d="M0 0 H80 L0 80 Z" fill="#E59500" opacity="0.08"/>
      
      {/* 8-pointed star in the corner */}
      <g transform="translate(25, 25)">
        <path d="M0 -15 L4 -4 L15 0 L4 4 L0 15 L-4 4 L-15 0 L-4 -4 Z" fill="#B85C38" opacity="0.3"/>
        <path d="M-10 -10 L0 -5 L10 -10 L5 0 L10 10 L0 5 L-10 10 L-5 0 Z" fill="#E59500" opacity="0.25"/>
        <circle cx="0" cy="0" r="3" fill="#2D3142" opacity="0.3"/>
      </g>
      
      {/* Intricate border lines */}
      <line x1="5" y1="5" x2="95" y2="5" stroke="#B85C38" strokeWidth="1" strokeDasharray="3 3" opacity="0.4"/>
      <line x1="5" y1="5" x2="5" y2="95" stroke="#B85C38" strokeWidth="1" strokeDasharray="3 3" opacity="0.4"/>
    </svg>
  );
};
