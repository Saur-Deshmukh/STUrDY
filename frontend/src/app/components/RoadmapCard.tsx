import React from 'react';
import { motion } from 'framer-motion';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

interface RoadmapCardProps {
  title: string;
  description: string;
  onClick: () => void;
}

const RoadmapCard: React.FC<RoadmapCardProps> = ({ title, description, onClick }) => {
  return (
    <motion.div
      onClick={onClick}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="relative group cursor-pointer h-full"
    >
      {/* 🔥 Glow Effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-amber-200/40 via-yellow-200/30 to-orange-200/40 blur-xl opacity-0 group-hover:opacity-100 transition duration-300"></div>

      {/* 🔥 Card */}
      <div className="relative h-full min-h-[180px] flex flex-col justify-between bg-white/80 backdrop-blur-md border border-gray-200 rounded-2xl p-6 shadow-md transition-all duration-300 group-hover:shadow-xl">

        {/* 🔹 TOP CONTENT */}
        <div>
          {/* Title */}
          <h3 className="text-xl font-bold mb-2 line-clamp-2 group-hover:text-amber-600 transition">
            {title}
          </h3>

          {/* Description */}
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
            {description}
          </p>
        </div>

        {/* 🔹 CTA (ALWAYS AT BOTTOM) */}
        <div className="flex items-center justify-between mt-6">
          
          <div className="flex items-center text-sm font-medium text-amber-600 opacity-0 group-hover:opacity-100 transition">
            Explore
            <ArrowForwardIcon className="ml-1 text-base group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* 🔥 Bottom Accent */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 to-yellow-400 rounded-b-2xl opacity-0 group-hover:opacity-100 transition"></div>
      </div>
    </motion.div>
  );
};

export default RoadmapCard;