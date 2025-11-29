import React, { useEffect, useRef } from "react";
import { Network } from "vis-network/standalone";

function GraphView({ grafo }) {
  const contenedor = useRef(null);

  useEffect(() => {
    const nodes = Object.keys(grafo).map((n) => ({
      id: n,
      label: n,
      color: {
        background: "#00eaff",
        border: "#008cba",
      },
      font: { color: "black", size: 22 },
    }));

    const edges = [];
    const set = new Set();

    Object.keys(grafo).forEach((nodo) => {
      grafo[nodo].forEach((dest) => {
        const id = [nodo, dest].sort().join("-");
        if (!set.has(id)) {
          set.add(id);
          edges.push({ from: nodo, to: dest, color: "#ffffff" });
        }
      });
    });

    new Network(
      contenedor.current,
      { nodes, edges },
      {
        physics: true,
        edges: { smooth: false },
        layout: { improvedLayout: true },
      }
    );
  }, [grafo]);

  return <div ref={contenedor} style={{ height: "500px" }}></div>;
}

export default GraphView;
