import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import type { NodeType } from "../../stores/type";
import { Matrix4, Quaternion, Vector3 } from "three";
import { snap5 } from "./helper";

export class InstanceRegistry {
  slotToUid: (string | undefined)[] = [];
  uidToSlot = new Map<string, number>();
  data: (NodeType | undefined)[] = [];
  // selectedIds: Set<string> = new Set<string>();
  _m = new Matrix4();
  _q = new Quaternion();
  _s = new Vector3();
  _p = new Vector3();
  register(slot: number, uid: string, data?: NodeType) {
    this.slotToUid[slot] = uid;
    this.uidToSlot.set(uid, slot);
    this.data[slot] = data;
  }

  unregisterBySlot(slot: number) {
    const uid = this.slotToUid[slot];
    if (uid !== undefined) this.uidToSlot.delete(uid);
    this.slotToUid[slot] = undefined;
    this.data[slot] = undefined;
  }

  getUid(slot: number) {
    return this.slotToUid[slot];
  }

  getSlot(uid: string) {
    return this.uidToSlot.get(uid);
  }

  clear() {
    this.slotToUid.length = 0;
    this.data.length = 0;
    this.uidToSlot.clear();
  }

  getTrsBySlot(mesh: InstancedMesh2, slot: number) {
    mesh.getMatrixAt(slot, this._m);
    this._m.decompose(this._p, this._q, this._s);
    this._p.set(snap5(this._p.x), snap5(this._p.y), snap5(this._p.z));
    this._s.set(snap5(this._s.x), snap5(this._s.y), snap5(this._s.z));
    return {
      position: this._p.clone(),
      quaternion: this._q.clone(),
      scale: this._s.clone(),
    };
  }
}
