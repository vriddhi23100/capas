/**
 * CAPAS system architecture — clean, minimal, perfectly aligned.
 */
export default function ArchitectureDiagram() {
  return (
    <svg
      viewBox="0 0 1200 560"
      className="w-full h-auto"
      role="img"
      aria-label="CAPAS system architecture"
    >
      <defs>
        <marker id="arrowGray" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#666" />
        </marker>
        <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#e50914" />
        </marker>
        <marker id="arrowOrange" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#f5a623" />
        </marker>
        <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#46d369" />
        </marker>
      </defs>

      {/* LAYER 1: External Signals */}
      <text x="40" y="35" fill="#666" fontSize="11" fontWeight="700" letterSpacing="0.1em">
        LAYER 1 — SIGNALS
      </text>

      {/* Reddit */}
      <rect x="70" y="50" width="140" height="70" rx="8" fill="#1a1a1a" stroke="#e50914" strokeWidth="2" />
      <text x="140" y="77" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">Reddit JSON</text>
      <text x="140" y="93" fill="#999" fontSize="9" textAnchor="middle">r/bollywood r/cricket</text>
      <text x="140" y="107" fill="#666" fontSize="8" textAnchor="middle">User-Agent only</text>

      {/* Google Trends */}
      <rect x="270" y="50" width="140" height="70" rx="8" fill="#1a1a1a" stroke="#f5a623" strokeWidth="2" />
      <text x="340" y="77" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">Google Trends</text>
      <text x="340" y="93" fill="#999" fontSize="9" textAnchor="middle">Search volume</text>
      <text x="340" y="107" fill="#666" fontSize="8" textAnchor="middle">Trending keywords</text>

      {/* NewsAPI */}
      <rect x="470" y="50" width="140" height="70" rx="8" fill="#1a1a1a" stroke="#e50914" strokeWidth="2" />
      <text x="540" y="77" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">NewsAPI</text>
      <text x="540" y="93" fill="#999" fontSize="9" textAnchor="middle">Headlines Sentiment</text>
      <text x="540" y="107" fill="#666" fontSize="8" textAnchor="middle">15 min cache</text>

      {/* Arrows down to HypeScore */}
      <line x1="140" y1="120" x2="140" y2="150" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="340" y1="120" x2="340" y2="150" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="540" y1="120" x2="540" y2="150" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />

      {/* LAYER 2: Signal Fusion + ML */}
      <text x="40" y="175" fill="#666" fontSize="11" fontWeight="700" letterSpacing="0.1em">
        LAYER 2 — FUSION &amp; ML
      </text>

      {/* HypeScore Fusion (centered) */}
      <rect x="220" y="190" width="240" height="65" rx="10" fill="#1a1a1a" stroke="#f5a623" strokeWidth="2.5" />
      <text x="340" y="216" fill="#f5a623" fontSize="13" fontWeight="700" textAnchor="middle">HypeScore Fusion</text>
      <text x="340" y="234" fill="#999" fontSize="8" textAnchor="middle">0.5·Reddit + 0.35·Trends + 0.15·News (EMA)</text>

      {/* ML Service (right side) */}
      <rect x="530" y="190" width="220" height="65" rx="8" fill="#1a1a1a" stroke="#e50914" strokeWidth="2" />
      <text x="640" y="216" fill="#e50914" fontSize="12" fontWeight="700" textAnchor="middle">FastAPI ML Service</text>
      <text x="640" y="234" fill="#999" fontSize="8" textAnchor="middle">LSTM + ARIMA + Random Forest</text>

      {/* Arrows from signals to fusion */}
      <line x1="140" y1="150" x2="280" y2="190" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="340" y1="150" x2="340" y2="190" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="540" y1="150" x2="400" y2="190" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />

      {/* Arrow from Fusion to ML */}
      <line x1="460" y1="222" x2="530" y2="222" stroke="#f5a623" strokeWidth="2" markerEnd="url(#arrowOrange)" />

      {/* LAYER 3: Scaling Strategies */}
      <text x="40" y="315" fill="#666" fontSize="11" fontWeight="700" letterSpacing="0.1em">
        LAYER 3 — SCALING
      </text>

      {/* Reactive */}
      <rect x="70" y="330" width="180" height="105" rx="8" fill="#1a1a1a" stroke="#e50914" strokeWidth="2" />
      <text x="160" y="357" fill="#e50914" fontSize="12" fontWeight="700" textAnchor="middle">Reactive HPA</text>
      <text x="160" y="373" fill="#999" fontSize="8" textAnchor="middle">Trigger: CPU &gt; 70%</text>
      <text x="160" y="385" fill="#999" fontSize="8" textAnchor="middle">Slow boot time</text>
      <text x="160" y="397" fill="#ccc" fontSize="8" textAnchor="middle">❌ Blindsided</text>
      <text x="160" y="409" fill="#ccc" fontSize="8" textAnchor="middle">on Black Swan</text>
      <text x="160" y="421" fill="#ccc" fontSize="8" textAnchor="middle">High SLA violations</text>

      {/* Predictive */}
      <rect x="310" y="330" width="180" height="105" rx="8" fill="#1a1a1a" stroke="#f5a623" strokeWidth="2" />
      <text x="400" y="357" fill="#f5a623" fontSize="12" fontWeight="700" textAnchor="middle">Predictive</text>
      <text x="400" y="373" fill="#999" fontSize="8" textAnchor="middle">ARIMA/LSTM only</text>
      <text x="400" y="385" fill="#999" fontSize="8" textAnchor="middle">No external signals</text>
      <text x="400" y="397" fill="#ccc" fontSize="8" textAnchor="middle">⚠️ Limited accuracy</text>
      <text x="400" y="409" fill="#ccc" fontSize="8" textAnchor="middle">Expensive recovery</text>
      <text x="400" y="421" fill="#ccc" fontSize="8" textAnchor="middle">after spike</text>

      {/* CAPAS - Highlighted */}
      <rect x="550" y="330" width="180" height="105" rx="8" fill="#0d3d0d" stroke="#46d369" strokeWidth="3" />
      <text x="640" y="357" fill="#46d369" fontSize="13" fontWeight="700" textAnchor="middle">CAPAS ✓ BEST</text>
      <text x="640" y="373" fill="#46d369" fontSize="8" fontWeight="600" textAnchor="middle">HypeScore + ML Hybrid</text>
      <text x="640" y="385" fill="#bbb" fontSize="8" textAnchor="middle">Fused external signals</text>
      <text x="640" y="397" fill="#46d369" fontSize="8" textAnchor="middle">✅ Pre-warming standby</text>
      <text x="640" y="409" fill="#46d369" fontSize="8" textAnchor="middle">8.3 min early warning</text>
      <text x="640" y="421" fill="#46d369" fontSize="8" textAnchor="middle">Optimal cost/SLA</text>

      {/* Simulation Engine */}
      <rect x="790" y="330" width="180" height="105" rx="8" fill="#1a1a1a" stroke="#666" strokeWidth="1.5" />
      <text x="880" y="357" fill="#fff" fontSize="12" fontWeight="700" textAnchor="middle">Simulation Engine</text>
      <text x="880" y="373" fill="#999" fontSize="8" textAnchor="middle">Node.js + Socket.IO</text>
      <text x="880" y="385" fill="#999" fontSize="8" textAnchor="middle">MovieMafia workload</text>
      <text x="880" y="397" fill="#999" fontSize="8" textAnchor="middle">Black Swan injector</text>
      <text x="880" y="409" fill="#999" fontSize="8" textAnchor="middle">Real-time metrics</text>
      <text x="880" y="421" fill="#999" fontSize="8" textAnchor="middle">comparator</text>

      {/* Arrows from ML down to strategies */}
      <line x1="340" y1="255" x2="160" y2="330" stroke="#e50914" strokeWidth="1.5" markerEnd="url(#arrowRed)" />
      <line x1="340" y1="255" x2="400" y2="330" stroke="#f5a623" strokeWidth="1.5" markerEnd="url(#arrowOrange)" />
      <line x1="340" y1="255" x2="640" y2="330" stroke="#46d369" strokeWidth="2.5" markerEnd="url(#arrowGreen)" />
      <line x1="640" y1="255" x2="880" y2="330" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />

      {/* Arrows from strategies to Simulation (horizontal) */}
      <line x1="250" y1="382" x2="790" y2="382" stroke="#666" strokeWidth="1" strokeDasharray="3,2" />
      <line x1="490" y1="382" x2="790" y2="382" stroke="#666" strokeWidth="1" strokeDasharray="3,2" />
      <line x1="730" y1="382" x2="790" y2="382" stroke="#46d369" strokeWidth="1.5" />

      {/* LAYER 4: Dashboard */}
      <text x="40" y="495" fill="#666" fontSize="11" fontWeight="700" letterSpacing="0.1em">
        LAYER 4 — OBSERVABILITY
      </text>

      <rect x="70" y="510" width="900" height="35" rx="8" fill="#1a1a1a" stroke="#666" strokeWidth="1" />
      <text x="520" y="533" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle">React Dashboard + MongoDB Telemetry</text>

      {/* Arrows down to dashboard */}
      <line x1="160" y1="435" x2="240" y2="510" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="400" y1="435" x2="420" y2="510" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />
      <line x1="640" y1="435" x2="600" y2="510" stroke="#46d369" strokeWidth="2" markerEnd="url(#arrowGreen)" />
      <line x1="880" y1="435" x2="800" y2="510" stroke="#666" strokeWidth="1.5" markerEnd="url(#arrowGray)" />

      {/* Legend */}
      <g>
        <circle cx="1040" cy="70" r="2.5" fill="#e50914" />
        <text x="1050" y="74" fill="#999" fontSize="8">Critical signals</text>

        <circle cx="1040" cy="90" r="2.5" fill="#f5a623" />
        <text x="1050" y="94" fill="#999" fontSize="8">Fused signal</text>

        <circle cx="1040" cy="110" r="2.5" fill="#46d369" />
        <text x="1050" y="114" fill="#999" fontSize="8">CAPAS path</text>
      </g>
    </svg>
  );
}
