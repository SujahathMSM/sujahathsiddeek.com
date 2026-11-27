/** The wiring finding at Blue Brand: two devices that can't share one bus. */
export function Rs485Visual() {
  return (
    <div className="flex h-full min-h-[340px] items-center justify-center bg-[#06090b] p-6">
      <svg viewBox="0 0 560 320" className="w-full max-w-[640px]" role="img" aria-label="A Raspberry Pi 5 with separate RS485 buses: one for the meter at 9600 baud, one for the BMS at 115200 baud with a custom protocol.">
        <defs>
          <linearGradient id="rs-fade" x1="0" x2="1">
            <stop offset="0" stopColor="#ffb547" stopOpacity="0.1" />
            <stop offset="1" stopColor="#ffb547" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <g fontFamily="var(--font-mono)" style={{ fontStretch: "87.5%" }}>
          <rect x="24" y="118" width="150" height="84" rx="12" fill="#10161a" stroke="#5fd4c4" strokeWidth="1.6" />
          <text x="99" y="155" textAnchor="middle" fill="#f2f4f3" fontSize="17" fontFamily="var(--font-sans)" fontWeight="650">Raspberry Pi 5</text>
          <text x="99" y="176" textAnchor="middle" fill="#8f9a98" fontSize="13">edge controller</text>

          {/* bus A: meter */}
          <path d="M174 140 H300 V80 H380" fill="none" stroke="#aeb8b6" strokeWidth="1.4" />
          <path d="M174 140 H300 V80 H380" fill="none" stroke="#ffb547" strokeWidth="2" strokeDasharray="3 20" strokeLinecap="round" className="dg-flow" />
          <text x="184" y="130" fill="#aeb8b6" fontSize="13">9600 baud</text>
          <rect x="380" y="50" width="156" height="60" rx="12" fill="#10161a" stroke="rgb(214 226 230 / 0.22)" />
          <text x="458" y="76" textAnchor="middle" fill="#f2f4f3" fontSize="16" fontFamily="var(--font-sans)" fontWeight="650">DTSU666 meter</text>
          <text x="458" y="95" textAnchor="middle" fill="#8f9a98" fontSize="13">fixed 9600 baud</text>

          {/* bus B: BMS */}
          <path d="M174 180 H300 V240 H380" fill="none" stroke="#aeb8b6" strokeWidth="1.4" />
          <path d="M174 180 H300 V240 H380" fill="none" stroke="#ffb547" strokeWidth="2" strokeDasharray="3 20" strokeLinecap="round" className="dg-flow" />
          <text x="184" y="200" fill="#aeb8b6" fontSize="13">115200 baud</text>
          <rect x="380" y="210" width="156" height="60" rx="12" fill="#10161a" stroke="#ffb547" strokeWidth="1.6" />
          <text x="458" y="236" textAnchor="middle" fill="#f2f4f3" fontSize="16" fontFamily="var(--font-sans)" fontWeight="650">JK BMS</text>
          <text x="458" y="255" textAnchor="middle" fill="#8f9a98" fontSize="13">custom protocol</text>

          <text x="24" y="300" fill="#8f9a98" fontSize="13">Separate buses, because the two can&apos;t run at one speed.</text>
        </g>
      </svg>
    </div>
  );
}
