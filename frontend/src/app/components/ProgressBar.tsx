import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress }) => {
  return (
    <div className="w-full">

      {/* 🔥 Progress Container */}
      <div className="relative w-full h-4 bg-amber-100/60 rounded-full overflow-hidden">

        {/* 🔥 Animated Fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 relative"
        >

          {/* ✨ Glow */}
          <div className="absolute inset-0 bg-white/20 blur-sm opacity-50"></div>

          {/* ✨ Shimmer */}
          <motion.div
            className="absolute top-0 left-0 h-full w-20 bg-white/30"
            animate={{ x: ['-100%', '300%'] }}
            transition={{
              repeat: Infinity,
              duration: 1.8,
              ease: 'linear'
            }}
          />
        </motion.div>
      </div>

      {/* 🔥 Floating Percentage */}
      <div className="flex justify-end mt-2">
        <motion.div
          key={progress}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium text-amber-700"
        >
          {Math.round(progress)}%
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressBar;