import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import type { MeshInterface } from "../interfaces/mesh.interface";
import type { InstanceType } from "../types/instance.type";
import { Matrix4, Quaternion, Vector3 } from "three";
import { snap5 } from "../hepper";

export class MeshService implements MeshInterface {
  private slotToUid: string[];
  private uidToSlot: Map<string, number>;

  private mesh: InstancedMesh2;
  private _m: Matrix4;

  private _p: Vector3;
  private _q: Quaternion;
  private _s: Vector3;
  constructor(mesh: InstancedMesh2) {
    this.mesh = mesh;
    this.slotToUid = [];
    this.uidToSlot = new Map<string, number>();
    this._m = new Matrix4();
    this._m = new Matrix4();
    this._q = new Quaternion();
    this._s = new Vector3();
    this._p = new Vector3();
  }

  add(instances: InstanceType[]) {
    const count = instances.length;
    let index = 0;
    this.mesh.addInstances(count, (obj, slot) => {
      const { position, quaternion, scale } = instances[index];
      const uid = crypto.randomUUID();
      obj.position.copy(position.clone());
      obj.quaternion.copy(quaternion.clone());
      obj.scale.copy(scale.clone());
      //register
      this.slotToUid[slot] = uid;
      this.uidToSlot.set(uid, slot);
      index++;
    });
  }

  updatePosition(slot: number, value: Vector3) {
    const { quaternion, scale } = this.getValueInstanceBySlot(slot);
    this._m.compose(value.clone(), quaternion, scale);
    this.mesh.setMatrixAt(slot, this._m);
  }

  updateQuaternion(slot: number, value: Quaternion) {
    const { position, scale } = this.getValueInstanceBySlot(slot);
    this._m.compose(position, value.clone(), scale);
    this.mesh.setMatrixAt(slot, this._m);
  }

  updateScale(slot: number, value: Vector3) {
    const { quaternion, position } = this.getValueInstanceBySlot(slot);
    this._m.compose(position, quaternion, value.clone());
    this.mesh.setMatrixAt(slot, this._m);
  }

  delete(uid: string) {
    const slot = this.getSlotByUid(uid);
    if (slot !== undefined) {
      this.slotToUid[slot] = "";
    }
  }

  clear() {
    this.slotToUid = [];
    this.uidToSlot.clear();
  }

  getSlotByUid(uid: string) {
    return this.uidToSlot.get(uid);
  }

  getUidBySlot(slot: number) {
    return this.slotToUid[slot];
  }

  getValueInstanceBySlot(slot: number): InstanceType {
    const uid = this.getUidBySlot(slot);
    this.mesh.getMatrixAt(slot, this._m);
    this._m.decompose(this._p, this._q, this._s);
    this._p.set(snap5(this._p.x), snap5(this._p.y), snap5(this._p.z));
    this._s.set(snap5(this._s.x), snap5(this._s.y), snap5(this._s.z));
    return {
      uid,
      position: this._p.clone(),
      quaternion: this._q.clone(),
      scale: this._s.clone(),
      opacity: 1,
    };
  }
}
