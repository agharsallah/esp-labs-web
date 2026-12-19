import { describe, expect, it } from "vitest";
import { accelFor, anglesFrom, ledFor, lineFor, rawFor } from "./imu-firmware";

describe("lesson M1 IMU firmware", () => {
  it("reads 1 g on Z when level, and 16384 counts at 2 g range", () => {
    const [ax, ay, az] = accelFor({ roll: 0, pitch: 0 });
    expect([ax, ay, az].map((v) => Math.round(v * 1000))).toEqual([0, 0, 1000]);
    expect(rawFor({ roll: 0, pitch: 0 })).toEqual([0, 0, 16384]);
  });

  it("round-trips tilt through accel and the atan2 formulas", () => {
    for (const tilt of [
      { roll: 0, pitch: 0 },
      { roll: 30, pitch: 0 },
      { roll: -20, pitch: 25 },
      { roll: 45, pitch: -20 },
    ]) {
      const back = anglesFrom(accelFor(tilt));
      expect(back.roll).toBeCloseTo(tilt.roll, 0);
      expect(back.pitch).toBeCloseTo(tilt.pitch, 0);
    }
  });

  it("prints roll,pitch with one decimal", () => {
    expect(lineFor({ roll: 0, pitch: 0 })).toBe("0.0,0.0");
    expect(lineFor({ roll: 12.345, pitch: -3.2 })).toBe("12.3,-3.2");
  });

  it("turns the LED red only past 30 degrees on either axis", () => {
    expect(ledFor({ roll: 20, pitch: 10 })).toBe("ok");
    expect(ledFor({ roll: 30, pitch: 0 })).toBe("tilted");
    expect(ledFor({ roll: 31, pitch: 0 })).toBe("tilted");
    expect(ledFor({ roll: 0, pitch: -31 })).toBe("tilted");
  });
});
