"use client";

/* AeroIntel's distance gate on a number line. Values are from the README:
   gate 0.48, reading limit 0.52, near-topic questions at 0.33–0.47, the weld
   question's closest chunk at 0.422 and its answer chunk at 0.495. */

const MIN = 0.3;
const MAX = 0.56;

export function DistanceGateVisual({ gate = 0.48, compact = false }: { gate?: number; compact?: boolean }) {
  const x = (v: number) => 40 + ((v - MIN) / (MAX - MIN)) * 520;
  const ticks = [0.3, 0.35, 0.4, 0.45, 0.5, 0.55];
  return (
    <div className={compact ? "" : "flex h-full min-h-[340px] items-center bg-[#06090b] p-6 md:p-8"}>
      <svg viewBox="0 0 600 260" className="w-full" role="img" aria-label={`Distance gate at ${gate.toFixed(2)}. Near-topic questions sit between 0.33 and 0.47, inside the gate. The weld question's closest chunk is at 0.422; its answer chunk at 0.495 is read because the reading limit is 0.52.`}>
        <g fontFamily="var(--font-mono)" style={{ fontStretch: "87.5%" }}>
          {/* near-topic band */}
          <rect x={x(0.33)} y={70} width={x(0.47) - x(0.33)} height={34} rx={6} fill="#ff6b5e" opacity={0.16} />
          <rect x={x(0.33)} y={70} width={x(0.47) - x(0.33)} height={34} rx={6} fill="none" stroke="#ff6b5e" strokeOpacity={0.6} />
          <text x={x(0.4)} y={92} textAnchor="middle" fill="#ff9b91" fontSize="14">near-topic, 0.33 to 0.47</text>

          {/* axis */}
          <line x1={40} x2={560} y1={150} y2={150} stroke="rgb(214 226 230 / 0.3)" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={146} y2={154} stroke="rgb(214 226 230 / 0.4)" />
              <text x={x(t)} y={174} textAnchor="middle" fill="#8f9a98" fontSize="13">{t.toFixed(2)}</text>
            </g>
          ))}
          <text x={40} y={200} fill="#8f9a98" fontSize="13">closer to the manual</text>
          <text x={560} y={200} textAnchor="end" fill="#8f9a98" fontSize="13">further away</text>

          {/* weld question */}
          <circle cx={x(0.422)} cy={150} r={7} fill="#5fd4c4" />
          <text x={x(0.422)} y={132} textAnchor="middle" fill="#cfeee8" fontSize="13">weld, closest 0.422</text>
          <circle cx={x(0.495)} cy={150} r={6} fill="none" stroke="#5fd4c4" strokeWidth={2} />
          <text x={x(0.495)} y={232} textAnchor="middle" fill="#cfeee8" fontSize="13">its answer, 0.495</text>
          <line x1={x(0.495)} x2={x(0.495)} y1={158} y2={218} stroke="#5fd4c4" strokeOpacity={0.4} strokeDasharray="2 3" />

          {/* reading limit */}
          <line x1={x(0.52)} x2={x(0.52)} y1={40} y2={160} stroke="#aeb8b6" strokeDasharray="3 4" />
          <text x={x(0.52) + 6} y={50} fill="#aeb8b6" fontSize="13">read to 0.52</text>

          {/* gate */}
          <line x1={x(gate)} x2={x(gate)} y1={22} y2={160} stroke="#ffb547" strokeWidth={2.4} />
          <text x={x(gate) < 150 ? x(gate) + 8 : x(gate) - 8} y={34} textAnchor={x(gate) < 150 ? "start" : "end"} fill="#ffb547" fontSize="14" fontWeight="600">gate {gate.toFixed(2)}</text>
        </g>
      </svg>
    </div>
  );
}
