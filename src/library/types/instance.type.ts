import type { Quaternion, Vector3 } from "three";

export type InstanceType = {
  uid: string;
  position: Vector3;
  quaternion: Quaternion;
  scale: Vector3;
  opacity: number;
};
