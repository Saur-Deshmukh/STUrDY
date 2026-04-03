import React from "react";
import { motion } from "framer-motion";

export interface RoadmapNode {
  id: string;
  title: string;
  status: "pending" | "completed" | string;
}

interface FlowNodeProps {
  node: RoadmapNode;
  onClick: (node: RoadmapNode) => void;
  index: number;
}

const FlowNode = ({ node, onClick, index }: FlowNodeProps) => {
  const isCompleted = node.status === "completed";

  return (
    <motion.div
      onClick={() => onClick(node)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className={`relative w-full min-h-[88px] px-6 py-4 rounded-2xl border text-sm font-medium cursor-pointer transition-all flex items-center
        ${
          isCompleted
            ? "bg-amber-100 border-amber-400 text-amber-800 shadow-sm"
            : "bg-white border-gray-200 hover:border-amber-400"
        }
        hover:shadow-lg
      `}
    >

      {/* 🔥 Step Number */}
      <div className="absolute -top-3 -left-3 w-6 h-6 text-xs flex items-center justify-center rounded-full bg-amber-400 text-white font-bold shadow">
        {index + 1}
      </div>

      {/* Title */}
      {node.title}
    </motion.div>
  );
};

export default FlowNode;