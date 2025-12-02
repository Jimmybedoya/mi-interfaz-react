// PantallaDibujar.jsx
import React, { useState } from "react";

export default function PantallaDibujar({ irBFS }) {
  // ------------------- ESTADO BÁSICO -------------------
  const [nodos, setNodos] = useState([]);
  const [aristas, setAristas] = useState([]);

  const [modo, setModo] = useState("mover");

  const [labelMode, setLabelMode] = useState("letters");
  const [customPrefix, setCustomPrefix] = useState("V");

  // para arrastrar nodos
  const [dragNodeId, setDragNodeId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // aristas
  const [edgeStartId, setEdgeStartId] = useState(null);
  const [edgeDeleteStartId, setEdgeDeleteStartId] = useState(null);

  const [mensaje, setMensaje] = useState(
    "Haz clic en el área blanca para crear nodos, luego arrastra para crear aristas."
  );

  // =====================================================
  // 🔥 NUEVO SISTEMA DE GENERACIÓN INTELIGENTE DE LABELS
  // =====================================================

  const generarLabel = () => {
    const usados = nodos.map((n) => n.label);

    // ====================== NUMÉRICO ======================
    if (labelMode === "numeric") {
      let num = 1;
      while (usados.includes(String(num))) num++;
      return String(num);
    }

    // ====================== LETRAS ======================
    if (labelMode === "letters") {
      // A→Z
      for (let i = 0; i < 26; i++) {
        const letra = String.fromCharCode(65 + i);
        if (!usados.includes(letra)) return letra;
      }

      // AA, AB, AC...
      let extra = usados.length - 26;
      return "A" + String.fromCharCode(65 + extra);
    }

    // ====================== CUSTOM (V1, V2, V3…) ======================
    if (labelMode === "custom") {
      let num = 1;
      while (usados.includes(customPrefix + num)) num++;
      return customPrefix + num;
    }
  };

  // ===================== MANEJADORES NODOS =====================

  const handleSvgClick = (e) => {
    if (modo !== "crearNodo") return;

    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const label = generarLabel();

    const nuevoNodo = {
      id: Date.now().toString() + Math.random().toString(16).slice(2),
      label,
      x,
      y,
    };

    setNodos((prev) => [...prev, nuevoNodo]);
    setMensaje(`Nodo "${label}" creado.`);
  };

  const handleNodeMouseDown = (e, nodo) => {
    e.stopPropagation();

    if (modo === "mover") {
      const svg = e.currentTarget.ownerSVGElement;
      const rect = svg.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      setDragNodeId(nodo.id);
      setDragOffset({ x: mouseX - nodo.x, y: mouseY - nodo.y });
    }

    else if (modo === "crearArista") {
      setEdgeStartId(nodo.id);
      setMensaje(`Selecciona el nodo destino para la arista desde "${nodo.label}".`);
    }

    else if (modo === "eliminarNodo") {
      setNodos((prev) => prev.filter((n) => n.id !== nodo.id));
      setAristas((prev) =>
        prev.filter((a) => a.from !== nodo.id && a.to !== nodo.id)
      );
      setMensaje(`Nodo "${nodo.label}" eliminado.`);
    }

    else if (modo === "eliminarArista") {
      if (!edgeDeleteStartId) {
        setEdgeDeleteStartId(nodo.id);
        setMensaje("Selecciona el otro nodo de la arista.");
      } else if (edgeDeleteStartId === nodo.id) {
        setEdgeDeleteStartId(null);
        setMensaje("Cancelado.");
      } else {
        setAristas((prev) =>
          prev.filter(
            (a) =>
              !(
                (a.from === edgeDeleteStartId && a.to === nodo.id) ||
                (a.from === nodo.id && a.to === edgeDeleteStartId)
              )
          )
        );
        const n1 = nodos.find((n) => n.id === edgeDeleteStartId);
        const n2 = nodo;
        setEdgeDeleteStartId(null);
        setMensaje(`Arista entre "${n1?.label}" y "${n2?.label}" eliminada.`);
      }
    }
  };

  const handleNodeMouseUp = (e, nodo) => {
    e.stopPropagation();

    if (modo === "crearArista" && edgeStartId && edgeStartId !== nodo.id) {
      const existe = aristas.some(
        (a) =>
          (a.from === edgeStartId && a.to === nodo.id) ||
          (a.from === nodo.id && a.to === edgeStartId)
      );

      if (!existe) {
        setAristas((prev) => [...prev, { from: edgeStartId, to: nodo.id }]);
        const n1 = nodos.find((n) => n.id === edgeStartId);
        const n2 = nodo;
        setMensaje(`Arista creada: (${n1?.label}, ${n2?.label}).`);
      } else {
        setMensaje("Esa arista ya existe.");
      }
      setEdgeStartId(null);
    }

    if (modo === "mover") {
      setDragNodeId(null);
    }
  };

  const handleSvgMouseMove = (e) => {
    if (modo !== "mover" || !dragNodeId) return;

    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const newX = mouseX - dragOffset.x;
    const newY = mouseY - dragOffset.y;

    setNodos((prev) =>
      prev.map((n) => (n.id === dragNodeId ? { ...n, x: newX, y: newY } : n))
    );
  };

  const handleSvgMouseUp = () => {
    if (modo === "mover") setDragNodeId(null);
  };

  // ===================== UTILIDADES =====================

  const construirGrafoParaBFS = () => {
    const grafo = {};
    nodos.forEach((n) => (grafo[n.label] = []));

    aristas.forEach((a) => {
      const n1 = nodos.find((n) => n.id === a.from);
      const n2 = nodos.find((n) => n.id === a.to);
      if (!n1 || !n2) return;

      if (!grafo[n1.label].includes(n2.label)) grafo[n1.label].push(n2.label);
      if (!grafo[n2.label].includes(n1.label)) grafo[n2.label].push(n1.label);
    });

    return grafo;
  };

  const handleConfirmar = () => {
    if (!nodos.length) {
      setMensaje("Crea al menos un nodo antes de continuar.");
      return;
    }

    const grafo = construirGrafoParaBFS();

    const nodosBFS = nodos.map((n) => ({
      label: n.label,
      x: n.x,
      y: n.y,
    }));

    irBFS(grafo, nodosBFS);
  };

  const handleLimpiar = () => {
    setNodos([]);
    setAristas([]);
    setMensaje("Lienzo limpio. Empieza creando nodos.");
  };

  // =======================================================
  // ======================= RENDER =========================
  // =======================================================

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLogoCircle}>
          <img
            src="https://herbario.espoch.edu.ec/style/espoch1.jpg"
            alt="Logo ESPOCH"
            style={{ width: 80, height: 80, objectFit: "contain" }}
          />
        </div>

        <h1 style={styles.headerTitle}>
          Escuela Superior Politécnica de Chimborazo
        </h1>
      </header>

      <h2 style={styles.titulo}>Dibujar Grafo – Modo tipo GraphOnline</h2>

      <div style={styles.panelControles}>
        {/* Modo */}
        <div style={styles.bloque}>
          <h3 style={styles.subtitulo}>Modo de edición</h3>
          <div style={styles.grupoBotones}>
            <button
              style={{ ...styles.btnModo, ...(modo === "mover" ? styles.btnModoActivo : {}) }}
              onClick={() => {
                setModo("mover");
                setMensaje("Modo mover: arrastra los nodos.");
              }}
            >
              🖐 Mover nodos
            </button>

            <button
              style={{ ...styles.btnModo, ...(modo === "crearNodo" ? styles.btnModoActivo : {}) }}
              onClick={() => {
                setModo("crearNodo");
                setMensaje("Haz clic para crear un nodo.");
              }}
            >
              ➕ Crear nodo
            </button>

            <button
              style={{ ...styles.btnModo, ...(modo === "crearArista" ? styles.btnModoActivo : {}) }}
              onClick={() => {
                setModo("crearArista");
                setMensaje("Arrastra para crear una arista.");
              }}
            >
              🔗 Crear arista
            </button>

            <button
              style={{ ...styles.btnModo, ...(modo === "eliminarNodo" ? styles.btnModoActivo : {}) }}
              onClick={() => {
                setModo("eliminarNodo");
                setMensaje("Haz clic en un nodo para eliminarlo.");
              }}
            >
              ❌ Eliminar nodo
            </button>

            <button
              style={{ ...styles.btnModo, ...(modo === "eliminarArista" ? styles.btnModoActivo : {}) }}
              onClick={() => {
                setModo("eliminarArista");
                setMensaje("Selecciona dos nodos para eliminar su arista.");
              }}
            >
              ✂ Eliminar arista
            </button>
          </div>
        </div>

        {/* Labels */}
        <div style={styles.bloque}>
          <h3 style={styles.subtitulo}>Nombres de los nodos</h3>

          <div style={styles.opcionesNombres}>
            <label style={styles.radioLabel}>
              <input
                type="radio"
                name="nameMode"
                value="numeric"
                checked={labelMode === "numeric"}
                onChange={() => setLabelMode("numeric")}
              />
              Numérico
            </label>

            <label style={styles.radioLabel}>
              <input
                type="radio"
                name="nameMode"
                value="letters"
                checked={labelMode === "letters"}
                onChange={() => setLabelMode("letters")}
              />
              Letras
            </label>

            <label style={styles.radioLabel}>
              <input
                type="radio"
                name="nameMode"
                value="custom"
                checked={labelMode === "custom"}
                onChange={() => setLabelMode("custom")}
              />
              Personalizado:
            </label>

            <input
              type="text"
              value={customPrefix}
              onChange={(e) => setCustomPrefix(e.target.value || "V")}
              style={styles.inputPrefix}
            />
          </div>
        </div>
      </div>

      <div style={styles.mensaje}>{mensaje}</div>

      {/* CANVAS */}
      <div style={styles.marcoCanvas}>
        <svg
          width="100%"
          height="470"
          onClick={handleSvgClick}
          onMouseMove={handleSvgMouseMove}
          onMouseUp={handleSvgMouseUp}
          style={styles.svg}
        >
          {/* Aristas */}
          {aristas.map((a, idx) => {
            const n1 = nodos.find((n) => n.id === a.from);
            const n2 = nodos.find((n) => n.id === a.to);
            if (!n1 || !n2) return null;

            return (
              <line
                key={idx}
                x1={n1.x}
                y1={n1.y}
                x2={n2.x}
                y2={n2.y}
                stroke="#8B0000AA"
                strokeWidth="4"
                strokeLinecap="round"
              />
            );
          })}

          {/* Nodos */}
          {nodos.map((n) => (
            <g
              key={n.id}
              onMouseDown={(e) => handleNodeMouseDown(e, n)}
              onMouseUp={(e) => handleNodeMouseUp(e, n)}
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: modo === "mover" ? "grab" : "pointer" }}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={22}
                fill="#007F3D"
                stroke="#8B0000"
                strokeWidth="3"
              />
              <text
                x={n.x}
                y={n.y + 6}
                textAnchor="middle"
                fill="white"
                fontWeight="bold"
                fontSize="16"
              >
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* BOTONES FINALES */}
      <div style={styles.panelBottom}>
        <button style={styles.btnLimpiar} onClick={handleLimpiar}>
          🧹 Limpiar todo
        </button>

        <button style={styles.btnConfirmar} onClick={handleConfirmar}>
          🟢 Confirmar grafo y ejecutar BFS
        </button>
      </div>
    </div>
  );
}

// ===================== ESTILOS =====================
const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#F5F5F5",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    background: "linear-gradient(90deg, #d40b0bff, #d40b0bff)",
    padding: "12px 40px",
    color: "white",
  },
  headerLogoCircle: {
    width: 80,
    height: 80,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "bold",
  },
  titulo: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 30,
    color: "#8B0000",
  },
  panelControles: {
    display: "flex",
    justifyContent: "space-between",
    padding: "10px 40px",
    flexWrap: "wrap",
  },
  bloque: {
    flex: 1,
    minWidth: 280,
  },
  subtitulo: {
    fontSize: 18,
    color: "#8B0000",
  },
  grupoBotones: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  btnModo: {
    padding: "8px 14px",
    borderRadius: 8,
    border: "1px solid #8B0000",
    backgroundColor: "white",
    color: "#8B0000",
    cursor: "pointer",
  },
  btnModoActivo: {
    backgroundColor: "#8B0000",
    color: "white",
  },
  opcionesNombres: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  radioLabel: {
    fontSize: 14,
  },
  inputPrefix: {
    border: "1px solid #8B0000",
    borderRadius: 5,
    padding: "3px 6px",
  },
  mensaje: {
    marginTop: 10,
    textAlign: "center",
    fontSize: 14,
    color: "#333",
  },
  marcoCanvas: {
    marginTop: 15,
    marginInline: 40,
    borderRadius: 20,
    border: "4px solid #8B0000",
    backgroundColor: "white",
  },
  svg: {
    display: "block",
  },
  panelBottom: {
    display: "flex",
    justifyContent: "center",
    gap: 20,
    marginTop: 20,
  },
  btnLimpiar: {
    padding: "10px 20px",
    backgroundColor: "gray",
    color: "white",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
  },
  btnConfirmar: {
    padding: "10px 26px",
    backgroundColor: "#007F3D",
    color: "white",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontSize: 16,
  },
};
