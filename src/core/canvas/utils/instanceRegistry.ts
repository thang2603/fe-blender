import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import type { NodeType } from "../../stores/type";
import { Matrix4, Quaternion, Vector3 } from "three";
import { generateUniqueId } from "./helper";
import { INIT_POSITION } from "../constants/data";

export class InstanceRegistry {
  slotToUid: (string | undefined)[] = [];
  uidToSlot = new Map<string, number>();
  data: (NodeType | undefined)[] = [];
  // selectedIds: Set<string> = new Set<string>();
  _m = new Matrix4();
  _pos = new Vector3();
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
    this._m.decompose(this._pos, this._q, this._s);

    return {
      position: this._pos.clone(),
      quaternion: this._q.clone(),
      scale: this._s.clone(),
    };
  }

  addInstances(
    mesh: InstancedMesh2,
    mousePosition: Vector3,
    data: NodeType[] | undefined,
  ) {
    if (!data) return;
    let index = 0;
    mesh.addInstances(data.length, (obj, idx) => {
      const item: NodeType = {
        ...data[index],
        id: generateUniqueId(),
        position: mousePosition.clone().add(data[index].position),
      };
      obj.position.copy(item.position.clone());
      obj.scale.copy(item.scale.clone());
      obj.quaternion.copy(item.quaternion.clone());

      this.register(idx, item.id, item);
      index++;
    });
    mesh.computeBVH();
  }
}
