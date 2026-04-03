import React from "react";
import { Dialog, Button } from "@mui/material";
import { motion } from "framer-motion";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReplayIcon from "@mui/icons-material/Replay";

const NodeModal = ({ open, onClose, node, onToggleStatus }) => {
    if (!node) return null;

    const isCompleted = node.status === "completed";

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <div className="p-6">

                {/* 🔥 Title + Status */}
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-xl font-bold">{node.title}</h2>

                    <span
                        className={`text-xs px-3 py-1 rounded-full ${isCompleted
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-500"
                            }`}
                    >
                        {isCompleted ? "Completed" : "Pending"}
                    </span>
                </div>

                {/* Description */}
                <p className="text-gray-600 mb-4">{node.description}</p>

                {/* 🔥 Action Button */}
                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                        onToggleStatus(node.id, isCompleted ? "pending" : "completed")
                    }
                    className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-medium transition-all mb-5
  ${isCompleted
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 text-white shadow-md hover:shadow-lg"
                        }
`}
                >
                    {isCompleted ? (
                        <>
                            <ReplayIcon fontSize="small" />
                            Mark as Pending
                        </>
                    ) : (
                        <>
                            <CheckCircleIcon fontSize="small" />
                            Mark as Complete
                        </>
                    )}
                </motion.button>

                {/* Resources */}
                <h4 className="font-semibold mb-2">🎥 Resources</h4>
                <ul className="space-y-2">
                    {node.video_links.map((link, i) => (
                        <li key={i}>
                            <a
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-amber-600 hover:text-amber-700"
                            >
                                Watch Resource {i + 1}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </Dialog>
    );
};

export default NodeModal;