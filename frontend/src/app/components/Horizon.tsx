import { motion } from 'motion/react';

interface HorizonProps {
  state?: 'neutral' | 'happy' | 'thinking';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Horizon({ state = 'neutral', size = 'md', className = '' }: HorizonProps) {
  const sizeMap = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const expressions = {
    neutral: { rotate: 0, scale: 1 },
    happy: { rotate: [0, -5, 5, 0], scale: [1, 1.1, 1] },
    thinking: { rotate: [0, 10, -10, 0], scale: 1 },
  };

  return (
    <motion.div
      className={`${sizeMap[size]} ${className} relative`}
      animate={expressions[state]}
      transition={{ duration: 0.5, repeat: state === 'thinking' ? Infinity : 0 }}
    >
      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dinosaur body */}
        <ellipse cx="50" cy="60" rx="35" ry="30" fill="#2ECC71" />
        
        {/* Head */}
        <circle cx="50" cy="30" r="20" fill="#2ECC71" />
        
        {/* Graduation cap */}
        <rect x="35" y="15" width="30" height="8" fill="#1F2328" rx="2" />
        <polygon points="50,10 30,18 70,18" fill="#1F2328" />
        <circle cx="65" cy="18" r="2" fill="#FFD54A" />
        
        {/* Eyes */}
        <circle cx="43" cy="28" r="3" fill="#1F2328" />
        <circle cx="57" cy="28" r="3" fill="#1F2328" />
        {state === 'happy' && (
          <>
            <circle cx="44" cy="27" r="1" fill="white" />
            <circle cx="58" cy="27" r="1" fill="white" />
          </>
        )}
        
        {/* Smile */}
        {state === 'happy' && (
          <path d="M 42 35 Q 50 40 58 35" stroke="#1F2328" strokeWidth="2" fill="none" />
        )}
        {state === 'neutral' && (
          <path d="M 42 36 L 58 36" stroke="#1F2328" strokeWidth="2" />
        )}
        {state === 'thinking' && (
          <ellipse cx="50" cy="36" rx="4" ry="2" fill="#1F2328" />
        )}
        
        {/* Pencil tail */}
        <g transform="translate(70, 70) rotate(-45)">
          <rect x="0" y="0" width="25" height="6" fill="#FFD54A" rx="1" />
          <polygon points="25,0 30,3 25,6" fill="#FF8A00" />
          <rect x="0" y="2" width="3" height="2" fill="#1F2328" />
        </g>
        
        {/* Thinking dots */}
        {state === 'thinking' && (
          <g>
            <motion.circle
              cx="70"
              cy="25"
              r="2"
              fill="#9AA3AE"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
            />
            <motion.circle
              cx="78"
              cy="20"
              r="2.5"
              fill="#9AA3AE"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
            />
            <motion.circle
              cx="86"
              cy="18"
              r="3"
              fill="#9AA3AE"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
            />
          </g>
        )}
      </svg>
    </motion.div>
  );
}
