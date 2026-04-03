import React from "react";
import FlowNode, { type RoadmapNode } from "./FlowNode";

interface RoadmapFlowProps {
  nodes: RoadmapNode[];
  onNodeClick: (node: RoadmapNode) => void;
}

const chunkNodes = (nodes: RoadmapNode[], size: number): RoadmapNode[][] => {
  const res: RoadmapNode[][] = [];
  for (let i = 0; i < nodes.length; i += size) {
    res.push(nodes.slice(i, i + size));
  }
  return res;
};

const RoadmapFlow = ({ nodes, onNodeClick }: RoadmapFlowProps) => {
  const rows = chunkNodes(nodes, 3);
  const nodeIndexById = new Map(nodes.map((node, idx) => [node.id, idx]));

  return (
    <div className="flex flex-col items-center mt-12 md:mt-16">

      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={`flex flex-col items-center ${
            rowIndex === rows.length - 1 ? "mb-0" : "mb-20"
          }`}
        >

          {/** Alternate row direction to create a clear serpentine flow. */}
          {(() => {
            const displayRow = rowIndex % 2 === 0 ? row : [...row].reverse();
            const isConnectorRow = rowIndex !== rows.length - 1;
            const connectFromLeft = rowIndex % 2 === 1;

            return (
              <div className="flex items-center justify-center">
                {displayRow.map((node, displayIndex) => {
                  const shouldDropToNextRow =
                    isConnectorRow &&
                    (connectFromLeft
                      ? displayIndex === 0
                      : displayIndex === displayRow.length - 1);

                  return (
                    <React.Fragment key={node.id}>
                      <div className="relative w-[260px]">
                        <FlowNode
                          node={node}
                          onClick={onNodeClick}
                          index={nodeIndexById.get(node.id) ?? displayIndex}
                        />

                        {shouldDropToNextRow && (
                          <div className="absolute left-1/2 top-full mt-5 -translate-x-1/2 flex flex-col items-center">
                            <div className="w-[2px] h-12 bg-amber-300" />
                            <div className="w-2.5 h-2.5 bg-amber-400 rounded-full mt-1" />
                          </div>
                        )}
                      </div>

                      {displayIndex !== displayRow.length - 1 && (
                        <div className="w-12 h-[2px] bg-amber-300" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            );
          })()}
        </div>
      ))}
    </div>
  );
};

export default RoadmapFlow;