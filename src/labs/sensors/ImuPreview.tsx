import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useFrameLoop } from "@/lib/animation";
import { Button, ButtonRow } from "@/ui/Button";
import { Caption } from "@/ui/Caption";
import { Terminal, useTerminalLog } from "@/ui/terminal/Terminal";
import type { WidgetProps } from "@/widgets/types";
import styles from "./sensors.module.css";
import { ledFor, lineFor, rawFor, type Tilt } from "./imu-firmware";

type PresetKey = "level" | "right" | "up" | "tipped";
const PRESETS: readonly { readonly key: PresetKey; readonly tilt: Tilt }[] = [
  { key: "level", tilt: { roll: 0, pitch: 0 } },
  { key: "right", tilt: { roll: 30, pitch: 0 } },
  { key: "up", tilt: { roll: 0, pitch: 25 } },
  { key: "tipped", tilt: { roll: 45, pitch: -20 } },
];

/**
 * Lesson M1 preview: an ESP32-S3 DevKitC-1 wired to an MPU6050 (SDA→8, SCL→9), a board that
 * tilts to the chosen pose, the accel numbers it reads, and the serial line it prints.
 */
export function ImuPreview(_: WidgetProps) {
  const { t } = useTranslation("labs-sensors");
  const term = useTerminalLog();
  const tilt = useRef<Tilt>({ roll: 0, pitch: 0 });
  const target = useRef<Tilt>({ roll: 0, pitch: 0 });
  const lastPrint = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const board = useRef<SVGGElement>(null);
  const module = useRef<SVGGElement>(null);
  const readout = useRef<SVGTextElement>(null);
  const led = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const boot: readonly string[] = [
      "[I][main.cpp:66] setup(): I2C on SDA=8 SCL=9 @ 400 kHz",
      "[I][main.cpp:70] begin(): WHO_AM_I = 0x68 (MPU6050)",
      "[I][main.cpp:83] setup(): streaming roll,pitch at 50 Hz",
    ];
    const timers = boot.map((line, i) => setTimeout(() => term.line(line, "info"), 220 * i));
    return () => {
      timers.forEach(clearTimeout);
      term.clear();
    };
  }, [term]);

  useFrameLoop(svg, ({ now, dt }) => {
    const k = Math.min(1, dt * 6);
    tilt.current = {
      roll: tilt.current.roll + (target.current.roll - tilt.current.roll) * k,
      pitch: tilt.current.pitch + (target.current.pitch - tilt.current.pitch) * k,
    };
    const { roll, pitch } = tilt.current;
    // Tilt the board-and-sensor drawing: roll turns it, pitch squashes its height a little.
    board.current?.setAttribute(
      "transform",
      `rotate(${roll.toFixed(1)} 84 96) translate(0 ${(pitch * 0.25).toFixed(1)})`,
    );
    module.current?.setAttribute(
      "transform",
      `rotate(${roll.toFixed(1)} 84 96) translate(0 ${(pitch * 0.25).toFixed(1)})`,
    );
    board.current?.setAttribute("opacity", "1");
    const raw = rawFor(tilt.current);
    if (readout.current) {
      readout.current.textContent = `ax ${raw[0]}   ay ${raw[1]}   az ${raw[2]}`;
    }
    const state = ledFor(tilt.current);
    led.current?.setAttribute("fill", state === "ok" ? "var(--ok)" : "var(--danger)");
    if (now - lastPrint.current >= 100) {
      lastPrint.current = now;
      term.line(`roll,pitch -> ${lineFor(tilt.current)}`, "plain");
    }
  });

  return (
    <div className={styles.sim}>
      <div className={styles.stage} dir="ltr">
        <svg ref={svg} viewBox="0 0 360 220" role="img" aria-label={t("imu.diagram")}>
          {/* the board: ESP32-S3 DevKitC-1, header along the right edge */}
          <g ref={board} style={{ transformOrigin: "104px 100px" }}>
            <rect x="34" y="64" width="118" height="82" rx="5" fill="var(--pcb)" stroke="var(--pcb-edge)" />
            <rect x="52" y="76" width="46" height="36" rx="2" fill="var(--metal-dark)" opacity="0.6" />
            <rect x="106" y="72" width="10" height="14" rx="1" fill="var(--metal)" />
            <rect x="120" y="116" width="24" height="14" rx="2" fill="var(--metal-dark)" />
            <text x="93" y="160" textAnchor="middle" className={styles.boardLabel}>ESP32-S3</text>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx="152" cy={78 + i * 12} r="2.4" fill="var(--pad)" />
            ))}
            <text x="146" y="72" textAnchor="end" className={styles.pinLabel}>SDA</text>
            <text x="146" y="84" textAnchor="end" className={styles.pinLabel}>SCL</text>
            <text x="146" y="96" textAnchor="end" className={styles.pinLabel}>GND</text>
            <text x="146" y="108" textAnchor="end" className={styles.pinLabel}>3V3</text>
            {/* the four wires stay glued to the board when it tilts */}
            <path d="M156 78 H196" stroke="var(--copper)" strokeWidth="2.5" className={styles.wire} />
            <path d="M156 90 H196" stroke="var(--muted)" strokeWidth="2.5" className={styles.wire} />
            <path d="M156 102 H196" stroke="var(--gnd)" strokeWidth="2.5" className={styles.wire} />
            <path d="M156 114 H196" stroke="var(--danger)" strokeWidth="2.5" className={styles.wire} />
          </g>

          {/* the module: GY-521 board, 4-pin header on its left edge */}
          <g ref={module} style={{ transformOrigin: "104px 100px" }}>
            <rect x="196" y="62" width="120" height="72" rx="4" fill="var(--part-blue)" opacity="0.92" />
            <rect x="222" y="74" width="38" height="32" rx="2" fill="var(--metal-dark)" />
            <rect x="232" y="82" width="18" height="18" rx="1" fill="var(--plastic)" />
            <text x="256" y="128" textAnchor="middle" className={styles.moduleLabel}>MPU6050</text>
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx="196" cy={78 + i * 12} r="2.4" fill="var(--pad)" />
            ))}
            <text x="204" y="72" className={styles.pinLabel}>SDA</text>
            <text x="204" y="84" className={styles.pinLabel}>SCL</text>
            <text x="204" y="96" className={styles.pinLabel}>GND</text>
            <text x="204" y="108" className={styles.pinLabel}>VCC</text>
          </g>

          <circle ref={led} cx="330" cy="60" r="5" fill="var(--ok)" />
          <text x="330" y="46" textAnchor="middle" className={styles.pinLabel}>LED</text>
          <text ref={readout} x="180" y="200" textAnchor="middle" className={styles.raw} />
        </svg>
        <div className={styles.presets}>
          <ButtonRow>
            {PRESETS.map((p) => (
              <Button key={p.key} onClick={() => { target.current = p.tilt; }}>
                {t(`imu.preset.${p.key}`)}
              </Button>
            ))}
          </ButtonRow>
        </div>
      </div>
      <Terminal log={term} title="$ uv run pio device monitor" />
      <Caption>{t("imu.caption")}</Caption>
    </div>
  );
}
