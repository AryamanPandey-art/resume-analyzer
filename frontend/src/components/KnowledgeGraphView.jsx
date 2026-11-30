import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import PremiumFileDropzone from "./PremiumFileDropzone";

export default function KnowledgeGraphView() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [graphData, setGraphData] = useState(null);

  // Layout bounds
  const width = 1250;
  const height = 750;

  // Render & Traversal states
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // Pan and Zoom
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.85);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleBuildGraph = async () => {
    if (!file) {
      alert("Please upload a candidate resume PDF first.");
      return;
    }

    setLoading(true);
    try {
      const parseForm = new FormData();
      parseForm.append("file", file);
      const parseRes = await axios.post("/api/v2/resume/parse", parseForm, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const parsedResume = parseRes.data;

      const graphRes = await axios.post("/api/v2/resume/knowledge-graph", parsedResume);
      const rawGraph = graphRes.data;

      setGraphData(rawGraph);

      // Perform column-based visual layout
      const laidOut = layoutNodes(rawGraph.nodes);
      setNodes(laidOut);
      setEdges(rawGraph.edges);
      setSelectedNode(null);
    } catch (error) {
      console.error(error);
      alert("Failed to build knowledge graph.");
    } finally {
      setLoading(false);
    }
  };

  const layoutNodes = (rawNodes) => {
    const categories = ["SKILL", "PROJECT", "EXPERIENCE", "EDUCATION", "CERTIFICATION"];
    const typeMap = {};
    categories.forEach(cat => typeMap[cat] = []);

    rawNodes.forEach(node => {
      if (typeMap[node.type]) {
        typeMap[node.type].push(node);
      } else {
        typeMap["SKILL"].push(node);
      }
    });

    const positioned = [];

    // 1. Position Skills with 2 staggered sub-columns for readable breathing room
    const skillList = typeMap["SKILL"];
    if (skillList.length > 0) {
      const colA = [];
      const colB = [];
      skillList.forEach((s, idx) => {
        if (idx % 2 === 0) colA.push(s);
        else colB.push(s);
      });

      const spacingA = (height - 120) / (colA.length + 1);
      colA.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 120,
          y: 60 + (idx + 1) * spacingA
        });
      });

      const spacingB = (height - 120) / (colB.length + 1);
      colB.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 280,
          y: 70 + (idx + 1) * spacingB
        });
      });
    }

    // 2. Position Projects
    const projectList = typeMap["PROJECT"];
    if (projectList.length > 0) {
      const spacing = (height - 140) / (projectList.length + 1);
      projectList.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 520,
          y: 70 + (idx + 1) * spacing
        });
      });
    }

    // 3. Position Experience
    const expList = typeMap["EXPERIENCE"];
    if (expList.length > 0) {
      const spacing = (height - 140) / (expList.length + 1);
      expList.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 780,
          y: 70 + (idx + 1) * spacing
        });
      });
    }

    // 4. Position Education (Top-Right)
    const eduList = typeMap["EDUCATION"];
    if (eduList.length > 0) {
      const zoneH = height * 0.45;
      const spacing = (zoneH - 60) / (eduList.length + 1);
      eduList.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 1040,
          y: 60 + (idx + 1) * spacing
        });
      });
    }

    // 5. Position Certifications (Bottom-Right)
    const certList = typeMap["CERTIFICATION"];
    if (certList.length > 0) {
      const startY = height * 0.52;
      const zoneH = height * 0.42;
      const spacing = (zoneH - 40) / (certList.length + 1);
      certList.forEach((node, idx) => {
        positioned.push({
          ...node,
          x: 1040,
          y: startY + (idx + 1) * spacing
        });
      });
    }

    return positioned;
  };

  // Interaction handlers
  const handleMouseDown = (e) => {
    // If clicking on SVG space, enable pan drag
    if (e.target.tagName === "svg" || e.target.tagName === "g" || e.target.id === "bg-rect") {
      setIsDragging(true);
      dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.05 : 0.95;
    setZoom(prev => Math.min(Math.max(prev * zoomFactor, 0.4), 2.5));
  };

  // Find coordinates helper
  const findNode = (id) => nodes.find(n => n.id === id);

  // Styling helper
  const getNodeColor = (type) => {
    switch (type) {
      case "SKILL": return "#3B82F6"; // Blue
      case "PROJECT": return "#10B981"; // Green
      case "EXPERIENCE": return "#8B5CF6"; // Purple
      case "EDUCATION": return "#F59E0B"; // Yellow
      case "CERTIFICATION": return "#EC4899"; // Pink
      default: return "#A0AEC0";
    }
  };

  // Traversal & highlight helpers
  const isConnected = (nodeId) => {
    if (!hoveredNode && !selectedNode) return true;
    const focusId = hoveredNode?.id || selectedNode?.id;
    if (nodeId === focusId) return true;
    return edges.some(e =>
      (e.sourceId === focusId && e.targetId === nodeId) ||
      (e.targetId === focusId && e.sourceId === nodeId)
    );
  };

  const isEdgeHighlighted = (edge) => {
    if (!hoveredNode && !selectedNode) return false;
    const focusId = hoveredNode?.id || selectedNode?.id;
    return edge.sourceId === focusId || edge.targetId === focusId;
  };

  return (
    <div className="knowledge-graph-root">
      <div className="section-title-wrapper">
        <h2>🕸️ Deterministic Resume Knowledge Graph</h2>
        <p className="subtitle-text">Interactive relational model displaying cross-section bindings and traversals</p>
      </div>

      {!graphData ? (
        <div className="card score-card stagger-enter" style={{ padding: "32px", display: "flex", flexDirection: "column", alignItems: "center" }}>

          <div style={{ width: "100%", maxWidth: "600px", marginBottom: "24px" }}>
            <PremiumFileDropzone
              title="Resume Intelligence Source"
              subtitle="Upload candidate PDF to construct relational entity map"
              accept=".pdf"
              multiple={false}
              onUpload={(f) => setFile(f)}
              files={file}
              onRemove={() => setFile(null)}
              isProcessing={loading}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#64748B", fontSize: "13px", fontWeight: "600", marginBottom: "32px" }}>
            <span>Resume PDF</span>
            <span>→</span>
            <span>Extracted Entities</span>
            <span>→</span>
            <span>Semantic Bindings</span>
            <span>→</span>
            <span>Relational Graph</span>
          </div>

          <button
            onClick={handleBuildGraph}
            disabled={loading || !file}
            className={`main-process-button ${file && !loading ? "hover-lift" : ""}`}
            style={{
              width: "100%",
              maxWidth: "400px",
              background: file && !loading ? "linear-gradient(90deg, #3B82F6, #2563EB)" : "rgba(30, 41, 59, 0.8)",
              color: file && !loading ? "#FFFFFF" : "#64748B",
              opacity: file && !loading ? 1 : 0.7,
              boxShadow: file && !loading ? "0 4px 14px rgba(59, 130, 246, 0.3)" : "none",
            }}
          >
            {loading ? "🔄 Mapping Entity Nodes..." : "🕸️ Compile Knowledge Graph"}
          </button>
        </div>
      ) : (
        <div className="graph-workspace fade-in-component" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 340px", gap: "24px", width: "100%" }}>

          {/* Main SVG Container */}
          <div className="card" style={{ padding: 0, overflow: "hidden", position: "relative", minWidth: 0 }}>

            {/* Visual Legend */}
            <div className="graph-legend" style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: "12px", zIndex: 10, fontSize: "11px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#3B82F6" }} /> Skills
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981" }} /> Projects
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#8B5CF6" }} /> Experience
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#F59E0B" }} /> Education
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#EC4899" }} /> Certs
              </span>
            </div>

            <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: "6px", zIndex: 10 }}>
              <button className="action-toggle-btn secondary-btn" style={{ padding: "4px 8px", fontSize: "12px" }} onClick={() => setZoom(z => z * 1.2)}>➕</button>
              <button className="action-toggle-btn secondary-btn" style={{ padding: "4px 8px", fontSize: "12px" }} onClick={() => setZoom(z => z * 0.8)}>➖</button>
              <button className="action-toggle-btn secondary-btn" style={{ padding: "4px 8px", fontSize: "12px" }} onClick={() => { setPan({ x: 0, y: 0 }); setZoom(0.85); }}>Reset</button>
            </div>

            <svg
              width="100%"
              height={height}
              style={{ cursor: isDragging ? "grabbing" : "grab" }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onWheel={handleWheel}
            >
              <rect id="bg-rect" width="100%" height="100%" fill="#111827" />

              <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>

                {/* Draw Edges */}
                {edges.map((edge, idx) => {
                  const source = findNode(edge.sourceId);
                  const target = findNode(edge.targetId);
                  if (!source || !target) return null;

                  const isHigh = isEdgeHighlighted(edge);
                  return (
                    <g key={idx}>
                      <line
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke={isHigh ? "#10B981" : "#1F2937"}
                        strokeWidth={isHigh ? 3 : 1.5}
                        strokeOpacity={isConnected(edge.sourceId) && isConnected(edge.targetId) ? 0.8 : 0.15}
                      />
                    </g>
                  );
                })}

                {/* Draw Nodes */}
                {nodes.map((node) => {
                  const color = getNodeColor(node.type);
                  const active = isConnected(node.id);
                  const isFocused = (hoveredNode?.id === node.id) || (selectedNode?.id === node.id);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onMouseEnter={() => setHoveredNode(node)}
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={() => setSelectedNode(node)}
                      style={{ cursor: "pointer" }}
                      opacity={active ? 1 : 0.2}
                    >
                      <circle
                        r={isFocused ? 14 : 9}
                        fill={color}
                        stroke="#1F2937"
                        strokeWidth={2}
                      />
                      <text
                        y={24}
                        textAnchor="middle"
                        fill={isFocused ? "#FFF" : "#9CA3AF"}
                        style={{ fontSize: isFocused ? "12px" : "10px", fontWeight: isFocused ? "bold" : "normal", pointerEvents: "none" }}
                      >
                        {node.label.length > 20 ? node.label.substring(0, 18) + "..." : node.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Details Sidebar panel */}
          <div className="graph-sidebar" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Action panel to switch resumes */}
            <button onClick={() => setGraphData(null)} className="action-toggle-btn secondary-btn" style={{ width: "100%" }}>
              ⬅️ Load Different Resume
            </button>

            {/* Selected Node Details */}
            <div className="card" style={{ flex: 1 }}>
              <h3 style={{ borderBottom: "1px solid #2D3748", paddingBottom: "8px", marginBottom: "12px" }}>ℹ️ Node Inspector</h3>
              {selectedNode ? (
                <div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px" }}>
                    <span className="badge" style={{ backgroundColor: getNodeColor(selectedNode.type) + "20", color: getNodeColor(selectedNode.type) }}>
                      {selectedNode.type}
                    </span>
                    <span style={{ fontSize: "11px", color: "#718096" }}>ID: {selectedNode.id}</span>
                  </div>
                  <p style={{ fontWeight: "bold", fontSize: "15px", color: "#FFF", lineHeight: "1.5" }}>{selectedNode.label}</p>

                  <div style={{ marginTop: "16px" }}>
                    <h4 style={{ fontSize: "12px", color: "#A0AEC0", marginBottom: "6px" }}>Connected Relations</h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {edges
                        .filter(e => e.sourceId === selectedNode.id || e.targetId === selectedNode.id)
                        .map((e, idx) => {
                          const otherNode = e.sourceId === selectedNode.id ? findNode(e.targetId) : findNode(e.sourceId);
                          return (
                            <div key={idx} style={{ fontSize: "11px", background: "#1F2937", padding: "8px 10px", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.04)" }}>
                              <span style={{ color: "#10B981", fontWeight: "600" }}>{e.relation}</span>
                              <span style={{ color: "#9CA3AF" }}> ➔ {otherNode?.label ? (otherNode.label.length > 32 ? otherNode.label.substring(0, 30) + "..." : otherNode.label) : "Unknown Entity"}</span>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "28px 16px", color: "#64748B" }}>
                  <div style={{ fontSize: "28px", marginBottom: "8px" }}>🕸️</div>
                  <h4 style={{ color: "#94A3B8", fontSize: "13px", fontWeight: "600", margin: "0 0 4px 0" }}>Select a Graph Node</h4>
                  <p style={{ color: "#64748B", fontSize: "12px", margin: 0 }}>Click any entity in the canvas to inspect its semantic properties and cross-section bindings.</p>
                </div>
              )}
            </div>

            {/* Traversal queries */}
            <div className="card">
              <h3 style={{ borderBottom: "1px solid #2D3748", paddingBottom: "8px", marginBottom: "12px" }}>🔍 Traversal Queries</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div>
                  <h4 style={{ fontSize: "11px", color: "#E2E8F0", marginBottom: "4px" }}>• Unsupported Skills (No Projects)</h4>
                  <div style={{ maxHeight: "80px", overflowY: "auto", background: "#1F2937", padding: "6px", borderRadius: "4px" }}>
                    {graphData.queryResults.skillsUnsupportedByProjects?.length > 0 ? (
                      graphData.queryResults.skillsUnsupportedByProjects.map((s, idx) => (
                        <div key={idx} style={{ fontSize: "11px", color: "#F87171" }}>{s}</div>
                      ))
                    ) : (
                      <span style={{ fontSize: "11px", color: "#4A5568" }}>All skills validated in projects</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: "11px", color: "#E2E8F0", marginBottom: "4px" }}>• Docker Validations (Experiences)</h4>
                  <div style={{ maxHeight: "80px", overflowY: "auto", background: "#1F2937", padding: "6px", borderRadius: "4px" }}>
                    {graphData.queryResults.experiencesValidatingDocker?.length > 0 ? (
                      graphData.queryResults.experiencesValidatingDocker.map((e, idx) => (
                        <div key={idx} style={{ fontSize: "10px", color: "#CBD5E1" }}>{e}</div>
                      ))
                    ) : (
                      <span style={{ fontSize: "11px", color: "#4A5568" }}>No Docker validations found</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
