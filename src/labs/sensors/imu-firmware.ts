// The logic of labs/sensors-lab-m1 (MPU6050 over I²C) as pure functions: what the sensor reads
// at a given tilt, how the firmware turns accel into roll/pitch, and what it prints. The preview
// only draws what these return.

export interface Tilt {
  /** Degrees, positive = leaning right (rotation about the vertical screen axis). */
  readonly roll: number;
  /** Degrees, positive = nose up. */
  readonly pitch: number;
}

/** Gravity vector in sensor axes for a given roll/pitch, in g (1 g = 16384 LSB on the 0x68). */
export function accelFor({ roll, pitch }: Tilt): readonly [number, number, number] {
  const r = (roll * Math.PI) / 180;
  const p = (pitch * Math.PI) / 180;
  // Start with gravity straight down the Z axis, then tilt: yaw-free roll then pitch.
  // Nose up tilts X negative on the MPU6050 (matching the atan2 formula); add 0 to turn -0 into 0.
  const ax = 0 - Math.sin(p);
  const ay = Math.sin(r) * Math.cos(p);
  const az = Math.cos(r) * Math.cos(p);
  return [ax, ay, az];
}

/** Roll and pitch in degrees from an accel reading (the classic atan2 formulas). */
export function anglesFrom(accel: readonly [number, number, number]): Tilt {
  const [ax, ay, az] = accel;
  return {
    roll: (Math.atan2(ay, az) * 180) / Math.PI,
    pitch: (Math.atan2(-ax, Math.sqrt(ay * ay + az * az)) * 180) / Math.PI,
  };
}

/** Recipe for the simulator: the sensor's raw counts for the current tilt. */
export function rawFor(tilt: Tilt): readonly [number, number, number] {
  return accelFor(tilt).map((g) => Math.round(g * 16384)) as unknown as readonly [number, number, number];
}

/** Format one serial line: "roll,pitch" in degrees, one decimal, like the firmware. */
export function lineFor(tilt: Tilt): string {
  return `${tilt.roll.toFixed(1)},${tilt.pitch.toFixed(1)}`;
}

/** How the firmware shows it on the board LED: green when level, red when tipped over 30°. */
export function ledFor(tilt: Tilt): "ok" | "tilted" {
  return Math.abs(tilt.roll) >= 30 || Math.abs(tilt.pitch) >= 30 ? "tilted" : "ok";
}
