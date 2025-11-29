import React, { useState, useEffect } from "react";

export default function PantallaBFS({ grafo, nodos, volver }) {
  const [inicio, setInicio] = useState("");
  const [modo, setModo] = useState("auto");
  const [ordenManual, setOrdenManual] = useState("");
  const [resultado, setResultado] = useState([]);
  const [tabla, setTabla] = useState([]);
  const [paso, setPaso] = useState(0);
  const [esConexo, setEsConexo] = useState(null);

  // ===== SISTEMA DE DRAG DE LOS NODOS =====
  const [dragging, setDragging] = useState(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const startDrag = (label, e) => {
    setDragging(label);
    setPos({ x: e.clientX, y: e.clientY });
  };

  const onDrag = (e) => {
    if (!dragging) return;

    const dx = e.clientX - pos.x;
    const dy = e.clientY - pos.y;

    nodos.forEach((n) => {
      if (n.label === dragging) {
        n.x += dx;
        n.y += dy;
      }
    });

    setPos({ x: e.clientX, y: e.clientY });
  };

  const endDrag = () => setDragging(null);

  // ====== VERIFICAR CONEXIDAD DEL GRAFO ======
  useEffect(() => {
    const claves = Object.keys(grafo);
    if (claves.length === 0) return setEsConexo(null);

    const visitados = new Set();
    const cola = [claves[0]];

    while (cola.length > 0) {
      const u = cola.shift();
      if (visitados.has(u)) continue;
      visitados.add(u);

      grafo[u].forEach((v) => {
        if (!visitados.has(v)) cola.push(v);
      });
    }

    setEsConexo(visitados.size === claves.length);
  }, [grafo]);

  // ===== BUSCAR NODO POR LABEL (PARA EL SVG) =====
  const buscarNodo = (label) => nodos.find((n) => n.label === label);

  // ===== GENERAR RECORRIDO BFS COMPLETO =====
  const generarBFS = () => {
    if (!inicio) {
      alert("Debes seleccionar un nodo inicial.");
      return;
    }

    const cola = [inicio];
    const visitados = new Set([inicio]);
    const padre = {};
    const niveles = { [inicio]: 0 };

    const ordenUsuario =
      modo === "manual"
        ? ordenManual.split(",").map((x) => x.trim())
        : [];

    const recorrido = [];
    const tablaTemp = [];

    while (cola.length > 0) {
      const u = cola.shift();
      recorrido.push(u);

      let vecinos = [...grafo[u]];

      if (modo === "auto") vecinos.sort();
      else if (modo === "manual")
        vecinos.sort((a, b) => ordenUsuario.indexOf(a) - ordenUsuario.indexOf(b));

      const nuevasAristas = [];

      vecinos.forEach((v) => {
        if (!visitados.has(v)) {
          visitados.add(v);
          cola.push(v);
          padre[v] = u;
          niveles[v] = niveles[u] + 1;
          nuevasAristas.push(`(${u},${v})`);
        }
      });

      tablaTemp.push({
        paso: tablaTemp.length + 1,
        nivel: niveles[u],
        nodo: u,
        aristas: nuevasAristas.length > 0 ? nuevasAristas.join(", ") : "Ninguna",
      });
    }

    setResultado(recorrido);
    setTabla(tablaTemp);
    setPaso(1);
  };

  // ======================================================
  // ======================= RENDER ========================
  // ======================================================
  return (
    <div style={styles.container}>
      {/* CONEXIDAD */}
      {esConexo === false && (
        <div style={styles.bannerBad}>✖ El grafo NO es conexo</div>
      )}
      {esConexo === true && (
        <div style={styles.bannerOk}>✔ El grafo ES conexo</div>
      )}

      {/* CONTROLES */}
      <div style={styles.controles}>
        <div>
          <label style={styles.label}>Nodo inicial:</label>
          <select
            style={styles.select}
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            disabled={!esConexo}
          >
            <option value="">-- Seleccionar --</option>
            {Object.keys(grafo).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={styles.label}>Tipo de recorrido:</label>
          <select
            style={styles.select}
            value={modo}
            onChange={(e) => setModo(e.target.value)}
            disabled={!esConexo}
          >
            <option value="auto">Automático (A→Z)</option>
            <option value="manual">Manual (usuario)</option>
          </select>
        </div>

        {modo === "manual" && (
          <input
            type="text"
            placeholder="Ej: A,B,D,C"
            value={ordenManual}
            onChange={(e) => setOrdenManual(e.target.value)}
            style={styles.inputManual}
          />
        )}

        <button
          style={styles.btnGenerar}
          disabled={!esConexo}
          onClick={generarBFS}
        >
          ▶ Generar recorrido BFS
        </button>
      </div>

      {/* PASO */}
      {resultado.length > 0 && (
        <h3 style={{ color: "#8B0000" }}>
          Paso actual: {paso} / {resultado.length}
        </h3>
      )}

      {/* GRAFICO + TABLA */}
      <div style={styles.flexRow}>
        {/* GRAFICO */}
        <div style={styles.marco}>
          <svg
            width="100%"
            height="500px"
            onMouseMove={onDrag}
            onMouseUp={endDrag}
          >
            {/* ARISTAS NORMALES */}
            {Object.keys(grafo).map((u) =>
              grafo[u].map((v, i) => {
                if (u >= v) return null;
                const n1 = buscarNodo(u);
                const n2 = buscarNodo(v);
                return (
                  <line
                    key={u + v + i}
                    x1={n1.x}
                    y1={n1.y}
                    x2={n2.x}
                    y2={n2.y}
                    stroke="#e2c6c6"
                    strokeWidth="3"
                  />
                );
              })
            )}

            {/* ARISTAS BFS (VERDE NEÓN) */}
            {tabla
              .slice(0, paso)
              .flatMap((t) =>
                t.aristas === "Ninguna"
                  ? []
                  : t.aristas.split(", ").map((ar) => {
                      const a = ar[1];
                      const b = ar[3];
                      const n1 = buscarNodo(a);
                      const n2 = buscarNodo(b);
                      return (
                        <line
                          key={ar}
                          x1={n1.x}
                          y1={n1.y}
                          x2={n2.x}
                          y2={n2.y}
                          stroke="#00FF88"
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                      );
                    })
              )}

            {/* NODOS */}
            {nodos.map((n, i) => (
              <g key={i}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={22}
                  fill={
                    tabla
                      .slice(0, paso)
                      .some((t) => t.nodo === n.label)
                      ? "#00FF88"
                      : "#007F3D"
                  }
                  stroke="#8B0000"
                  strokeWidth="3"
                  onMouseDown={(e) => startDrag(n.label, e)}
                  style={{ cursor: "grab" }}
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

          {/* BOTONES */}
          <div style={{ marginTop: "10px" }}>
            <button
              disabled={paso >= resultado.length}
              style={styles.btnPaso}
              onClick={() => setPaso(paso + 1)}
            >
              ➜ Siguiente paso
            </button>

            <button style={styles.btnReiniciar} onClick={() => setPaso(1)}>
              ↺ Reiniciar
            </button>
          </div>
        </div>

        {/* TABLA BFS */}
        <div style={styles.tablaMarco}>
          <h2 style={{ color: "#8B0000" }}>Tabla de Recorrido BFS</h2>

          <table style={styles.tabla}>
            <thead>
              <tr style={styles.thead}>
                <th>Paso</th>
                <th>Nivel</th>
                <th>Nodo</th>
                <th>Nuevas Aristas</th>
              </tr>
            </thead>

            <tbody>
              {tabla.slice(0, paso).map((t, i) => (
                <tr
                  key={i}
                  style={{
                    background: i === paso - 1 ? "#007F3D" : "#8B0000",
                    color: "white",
                  }}
                >
                  <td>{t.paso}</td>
                  <td>{t.nivel}</td>
                  <td>{t.nodo}</td>
                  <td>{t.aristas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button style={styles.btnVolver} onClick={volver}>
        ⟵ Volver al menú
      </button>
    </div>
  );
}

// ===================== ESTILOS INSTITUCIONALES =====================

const styles = {
  container: {
    textAlign: "center",
    background: "#F5F5F5",
    padding: "20px",
    minHeight: "100vh",
  },
  bannerOk: {
    background: "#007F3D",
    padding: "10px 25px",
    color: "white",
    fontSize: "18px",
    borderRadius: "10px",
    width: "fit-content",
    margin: "0 auto",
    fontWeight: "bold",
  },
  bannerBad: {
    background: "#8B0000",
    padding: "10px 25px",
    color: "white",
    fontSize: "18px",
    borderRadius: "10px",
    width: "fit-content",
    margin: "0 auto",
    fontWeight: "bold",
  },
  controles: {
    display: "flex",
    justifyContent: "center",
    gap: "20px",
    marginBottom: "15px",
    marginTop: "20px",
  },
  label: { fontWeight: "bold", color: "#8B0000" },
  select: {
    padding: "10px",
    border: "2px solid #8B0000",
    borderRadius: "10px",
    fontSize: "16px",
  },
  inputManual: {
    padding: "10px",
    border: "2px solid #8B0000",
    borderRadius: "10px",
    width: "180px",
  },
  btnGenerar: {
    background: "#8B0000",
    color: "white",
    padding: "12px 25px",
    borderRadius: "10px",
    fontWeight: "bold",
    border: "none",
    cursor: "pointer",
  },
  flexRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "20px",
  },
  marco: {
    width: "60%",
    border: "4px solid #8B0000",
    borderRadius: "20px",
    background: "white",
    padding: "10px",
  },
  tablaMarco: {
    width: "35%",
    border: "4px solid #8B0000",
    borderRadius: "20px",
    background: "white",
    padding: "10px",
  },
  tabla: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "15px",
  },
  thead: {
    background: "#8B0000",
    color: "white",
  },
  btnPaso: {
    background: "#8B0000",
    color: "white",
    padding: "10px 20px",
    border: "none",
    borderRadius: "10px",
    marginRight: "10px",
    cursor: "pointer",
  },
  btnReiniciar: {
    background: "gray",
    color: "white",
    padding: "10px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    border: "none",
  },
  btnVolver: {
    marginTop: "25px",
    background: "#8B0000",
    color: "white",
    padding: "12px 25px",
    borderRadius: "10px",
    fontSize: "18px",
    border: "none",
    cursor: "pointer",
  },
};
