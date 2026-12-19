// Lessons of the "sensors" track. Strings may carry the inline markup RichText understands:
// <b>, <i>, <code> and <span class="snd-parts|need|opt">.
import type { LessonEntry } from "@/domain/lesson";

export const sensorsLessons = [
  {
    kind: "lesson",
    id: "M1",
    track: "sensors",
    title: "Tilt",
    status: "built, not flashed",
    heading: "Read a 6-axis IMU over I²C",
    goal: "Wire an MPU6050 breakout to the board and watch roll and pitch stream over the serial monitor.",
    learn: ["I²C wiring and scan", "WHO_AM_I register check", "accel → angle maths", "50 Hz serial stream"],
    pins: [
      { pin: "8", role: "SDA", side: "L" },
      { pin: "9", role: "SCL", side: "L" },
      { pin: "GND", role: "VCC/GND", side: "L" },
    ],
    cmd: "uv run pio run -d labs/sensors-lab-m1 -e sensors-lab-m1 -t upload -t monitor",
    wiring: {
      rows: [
        ["MPU6050 <b>VCC</b>", "3V3", "3.3 V only — never 5 V"],
        ["MPU6050 <b>GND</b>", "GND", "any GND pin"],
        ["MPU6050 <b>SDA</b>", "GPIO 8", "the board's default I²C SDA"],
        ["MPU6050 <b>SCL</b>", "GPIO 9", "the board's default I²C SCL"],
      ],
    },
    steps: [
      "Unplug USB. Wire the module as in the table: VCC→3V3, GND→GND, SDA→GPIO 8, SCL→GPIO 9.",
      "Plug back in and run the command. The sketch scans the I²C bus first.",
      "Look for <code>0x68</code> in the scan output (some clones answer <code>0x69</code>).",
      "Tilt the board. Watch <code>roll</code> and <code>pitch</code> change, and the on-board LED follow.",
    ],
    note: "Nothing on the bus? Check the module's VCC pin really gets <b>3.3 V</b>, and that SDA/SCL are not swapped.",
    preview: {
      widget: "imu",
    },
    panels: [],
  },
] as const satisfies readonly LessonEntry[];
