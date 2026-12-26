import type { Quaternion, Vector3 } from "three";

export type InstanceType = {
  uid: string;
  type: string;
  position: Vector3;
  quaternion: Quaternion;
  scale: Vector3;
  rotation: Vector3;
  color: string;
  opacity: number;
};
