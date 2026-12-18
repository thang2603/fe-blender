import { Euler, MathUtils, Quaternion } from "three";
import { INIT_POSITION } from "../core/canvas/constants/data";

const PRECISION = 1e5;
const _euler = new Euler();
export const snap5 = (v: number) => Math.round(v * PRECISION) / PRECISION;

export const quaternionToDegrees = (
  q: Quaternion,
  order: "XYZ" | "YXZ" | "ZXY" = "XYZ",
) => {
  _euler.setFromQuaternion(q, order);
  return INIT_POSITION.clone().set(
    snap5(_euler.x * MathUtils.RAD2DEG),
    snap5(_euler.y * MathUtils.RAD2DEG),
    snap5(_euler.z * MathUtils.RAD2DEG),
  );
};
