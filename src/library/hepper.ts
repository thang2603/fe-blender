import { Euler, MathUtils, Quaternion, Vector3, type EulerOrder } from "three";

const { degToRad, radToDeg } = MathUtils;

const PRECISION = 1e5;
const _euler = new Euler();
const _quat = new Quaternion();

// + 0 để đổi -0 thành 0
export const snap5 = (v: number) => Math.round(v * PRECISION) / PRECISION + 0;

export const formatVector = (v: Vector3) =>
  new Vector3(snap5(v.x), snap5(v.y), snap5(v.z));

export const quaternionToDegrees = (
  q: Quaternion,
  order: EulerOrder = "XYZ",
): Vector3 => {
  _euler.setFromQuaternion(_quat.copy(q).normalize(), order);

  return new Vector3(
    snap5(radToDeg(_euler.x)),
    snap5(radToDeg(_euler.y)),
    snap5(radToDeg(_euler.z)),
  );
};

export const degreesToQuaternion = (
  rotation: Vector3,
  order: EulerOrder = "XYZ",
): Quaternion => {
  _euler.set(
    degToRad(rotation.x),
    degToRad(rotation.y),
    degToRad(rotation.z),
    order,
  );
  return new Quaternion().setFromEuler(_euler);
};
