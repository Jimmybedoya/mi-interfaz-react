import React, { useEffect, useRef } from "react";
import * as d3 from "d3";

const GraphViewAnim = ({ nodes, edges, order }) => {
  const svgRef = useRef();
  const wrapperRef = useRef();

  useEffect(() => {
    if (!nodes || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // limpiar antes de dibujar

    const width = wrapperRef.current.clientWidth;
    const height = wrapperRef.current.clientHeight;

    const g = svg.append("g"); // grupo — aquí aplicamos zoom

    // --- CONFIGURACIÓN DE ZOOM ---
    const zoom = d3.zoom().scaleExtent([0.3, 3]).on("zoom", (event) => {
      g.attr("transform", event.transform);
    });

    svg.call(zoom);

    // --- SIMULACIÓN DEL GRAFO ---
    const simulation = d3
      .forceSimulation(nodes)
      .force(
        "link",
        d3.forceLink(edges).id((d) => d.id).distance(80)
      )
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2));

    // --- DIBUJAR ENLACES ---
    const link = g
      .append("g")
      .selectAll("line")
      .data(edges)
      .enter()
      .append("line")
      .attr("stroke", "#444")
      .attr("stroke-width", 2);

    // --- DIBUJAR NODOS ---
    const node = g
      .append("g")
      .selectAll("circle")
      .data(nodes)
      .enter()
      .append("circle")
      .attr("r", 22)
      .attr("fill", "#ff4444")
      .attr("stroke", "#111")
      .attr("stroke-width", 3)
      .call(
        d3
          .drag()
          .on("start", (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on("drag", (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on("end", (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // --- ETIQUETAS DE LOS NODOS ---
    const labels = g
      .append("g")
      .selectAll("text")
      .data(nodes)
      .enter()
      .append("text")
      .text((d) => d.id)
      .attr("text-anchor", "middle")
      .attr("dy", 5)
      .attr("font-size", "16px")
      .attr("fill", "white")
      .attr("pointer-events", "none");

    // --- ACTUALIZACIÓN EN CADA TICK ---
    simulation.on("tick", () => {
      link
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);

      node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);

      labels.attr("x", (d) => d.x).attr("y", (d) => d.y);
    });
  }, [nodes, edges]);

  return (
    <div
      ref={wrapperRef}
      style={{
        width: "100%",
        height: "600px",
        border: "3px solid gray",
        borderRadius: "10px",
        background: "#111"
      }}
    >
      <svg ref={svgRef} width="100%" height="100%"></svg>
    </div>
  );
};

export default GraphViewAnim;
