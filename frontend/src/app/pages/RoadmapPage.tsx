import React, { useState, useEffect } from 'react';
import RoadmapCard from '../components/RoadmapCard';
import ProgressBar from '../components/ProgressBar';
import RoadmapFlow from '../components/RoadmapFlow';
import NodeModal from '../components/NodeModal';
import { CircularProgress, Alert, Button } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

interface Roadmap {
    exam_type: string;
    title: string;
    description: string;
}

interface RoadmapDetail extends Roadmap {
    nodes: Node[];
}

interface Node {
    id: string;
    title: string;
    description: string;
    video_links: string[];
    order_index: number;
    status: 'pending' | 'completed';
}

const API_BASE_URL = 'http://localhost:5000';

const RoadmapPage = () => {
    const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
    const [selectedRoadmap, setSelectedRoadmap] = useState<RoadmapDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedNode, setSelectedNode] = useState<any>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
        const token = localStorage.getItem('accessToken');
        const headers = {
            ...options.headers,
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        };
        const response = await fetch(url, { ...options, headers });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    };

    useEffect(() => {
        const fetchRoadmaps = async () => {
            try {
                setLoading(true);
                const data = await fetchWithAuth(`${API_BASE_URL}/roadmaps/`);
                setRoadmaps(data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch roadmaps.');
            } finally {
                setLoading(false);
            }
        };
        fetchRoadmaps();
    }, []);

    const handleSelectRoadmap = async (examType: string) => {
        try {
            setLoading(true);
            const data = await fetchWithAuth(`${API_BASE_URL}/roadmaps/${examType}`);
            data.nodes.sort((a: Node, b: Node) => a.order_index - b.order_index);
            setSelectedRoadmap(data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch roadmap details.');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleNodeStatus = async (nodeId, newStatus) => {
        if (!selectedRoadmap) return;

        const originalNodes = selectedRoadmap.nodes;

        const updatedNodes = originalNodes.map(node =>
            node.id === nodeId ? { ...node, status: newStatus } : node
        );

        setSelectedRoadmap({ ...selectedRoadmap, nodes: updatedNodes });

        // 🔥 FIX: also update selectedNode
        const updatedNode = updatedNodes.find(n => n.id === nodeId);
        if (updatedNode) setSelectedNode(updatedNode);

        try {
            await fetchWithAuth(
                `${API_BASE_URL}/roadmaps/${selectedRoadmap.exam_type}/progress`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        node_id: nodeId,
                        status: newStatus,
                    }),
                }
            );
        } catch (err) {
            setSelectedRoadmap({ ...selectedRoadmap, nodes: originalNodes });
        }
    };

    const handleBackToList = () => {
        setSelectedRoadmap(null);
    };

    // 🔥 Loading State (Upgraded)
    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-64 gap-4">
                <CircularProgress />
                <p className="text-gray-500 text-sm animate-pulse">Loading your roadmap...</p>
            </div>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    return (
        <div className="p-4 sm:p-6 min-h-screen">

            <AnimatePresence mode="wait">

                {/* 🔹 ROADMAP DETAIL VIEW */}
                {selectedRoadmap && (
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4 }}
                    >
                        <Button
                            onClick={handleBackToList}
                            variant="outlined"
                            className="mb-6 hover:scale-105 transition-transform"
                        >
                            ← Back
                        </Button>

                        <motion.h1
                            className="text-3xl font-bold mb-2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            {selectedRoadmap.title}
                        </motion.h1>

                        <p className="text-gray-600 mb-6">{selectedRoadmap.description}</p>

                        {/* 🔥 Progress Section */}
                        <div className="mb-10 p-4 rounded-xl bg-white shadow-sm border">
                            <ProgressBar
                                progress={
                                    (selectedRoadmap.nodes.filter(n => n.status === 'completed').length /
                                        selectedRoadmap.nodes.length) *
                                    100
                                }
                            />
                            <p className="text-right text-sm mt-2 text-gray-500">
                                {
                                    Math.round(
                                        (selectedRoadmap.nodes.filter(n => n.status === 'completed').length /
                                            selectedRoadmap.nodes.length) *
                                        100
                                    )
                                }
                                % Complete
                            </p>
                        </div>

                        {/* 🔥 ROADMAP FLOW */}
                        <div className="relative">
                            <RoadmapFlow
                                nodes={selectedRoadmap.nodes}
                                onNodeClick={(node) => {
                                    setSelectedNode(node);
                                    setModalOpen(true);
                                }}
                            />
                            <NodeModal
                                open={modalOpen}
                                onClose={() => setModalOpen(false)}
                                node={selectedNode}
                                onToggleStatus={handleToggleNodeStatus}
                            />
                        </div>
                    </motion.div>
                )}

                {/* 🔹 ROADMAP LIST VIEW */}
                {!selectedRoadmap && (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.h1
                            className="text-3xl font-bold mb-8"
                            initial={{ y: -10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                        >
                            Explore Roadmaps
                        </motion.h1>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                            {roadmaps.map((roadmap, i) => (
                                <motion.div
                                    key={roadmap.exam_type}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    whileHover={{ scale: 1.04 }}
                                >
                                    <RoadmapCard
                                        title={roadmap.title}
                                        description={roadmap.description}
                                        onClick={() => handleSelectRoadmap(roadmap.exam_type)}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}

            </AnimatePresence>
        </div>
    );
};

export default RoadmapPage;