import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import type { MeshInterface } from "../interfaces/mesh.interface";
import type { InstanceType } from "../types/instance.type";
import { Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { formatVector, quaternionToDegrees, snap5 } from "../hepper";
import type { TransformControlsMode } from "three/examples/jsm/Addons.js";
import { INIT_INSTANCE_NODE } from "../../core/canvas/constants/data";
const STRIDE = 10;
const MIN_SCALE = 1e-4;
export class MeshService implements MeshInterface {
  private slotToUid: Array<string | undefined>;
  private uidToSlot: Map<string, number>;
  private selected: Set<string>;
  private startSlots: number[];
  private mesh: InstancedMesh2;
  private _m: Matrix4;

  private _p: Vector3;
  private _q: Quaternion;
  private _s: Vector3;
  private origin: Vector3;
  private startQuat: Quaternion;
  private startScale: Vector3;
  private _logD: Vector3;
  private _dPos: Vector3;
  private _dScale: Vector3;
  private _dQuat: Quaternion;
  private _inv: Quaternion;
  private startTransform: Float32Array | undefined;
  private type: string;
  constructor(mesh: InstancedMesh2, type: string) {
    this.mesh = mesh;
    this.type = type;
    this.slotToUid = [];
    this.uidToSlot = new Map<string, number>();
    this.selected = new Set<string>();
    this.startSlots = [];
    // transform
    this._m = new Matrix4();
    this._m = new Matrix4();
    this._q = new Quaternion();
    this._s = new Vector3();
    this._p = new Vector3();
    this.origin = new Vector3();
    this.startQuat = new Quaternion();
    this.startScale = new Vector3(1, 1, 1);
    this._logD = new Vector3();
    this._dPos = new Vector3();
    this._dScale = new Vector3();
    this._dQuat = new Quaternion();
    this._inv = new Quaternion();
  }

  add(instances: InstanceType[], mousePosition: Vector3) {
    const count = instances.length;
    let index = 0;
    this.mesh.addInstances(count, (obj, slot) => {
      const { position, quaternion, scale, color, opacity } = instances[index];
      const uid = crypto.randomUUID();
      obj.position.copy(position.clone().add(mousePosition));
      obj.quaternion.copy(quaternion.clone());
      obj.scale.copy(scale.clone());
      obj.color = color;
      obj.opacity = opacity;
      //register
      this.slotToUid[slot] = uid;
      this.uidToSlot.set(uid, slot);
      index++;
    });
  }

  updatePosition(slot: number, value: Vector3) {
    const { quaternion, scale } = this.getValueInstanceBySlot(slot);
    const newPosition = formatVector(value);
    this._m.compose(newPosition, quaternion, scale);
    this.mesh.setMatrixAt(slot, this._m);
  }

  updateQuaternion(slot: number, value: Quaternion) {
    const { position, scale } = this.getValueInstanceBySlot(slot);
    this._m.compose(position, value.clone(), scale);
    this.mesh.setMatrixAt(slot, this._m);
  }

  updateScale(slot: number, value: Vector3) {
    const { quaternion, position } = this.getValueInstanceBySlot(slot);
    const newScale = formatVector(value);
    this._m.compose(position, quaternion, newScale);
    this.mesh.setMatrixAt(slot, this._m);
  }

  updateColor(slot: number, value: string) {
    this.mesh.setColorAt(slot, value);
  }

  updateOpacity(slot: number, value: number) {
    this.mesh.setOpacityAt(slot, value);
  }

  delete() {
    const slots: number[] = [];
    for (const uid of this.selected) {
      const slot = this.getSlotByUid(uid);
      if (slot === undefined) continue;
      this.slotToUid[slot] = undefined;
      this.uidToSlot.delete(uid);
      slots.push(slot);
    }
    this.selected.clear();
    console.log(this.slotToUid);
    if (slots.length) this.mesh.removeInstances(...slots);
  }

  clear() {
    this.slotToUid = [];
    this.uidToSlot.clear();
  }

  //selected
  selectOnly(slot: number) {
    const uid = this.getUidBySlot(slot);
    this.selected.clear();
    if (uid) {
      this.selected.add(uid);
    }
  }

  toggleSelect(slot: number) {
    const uid = this.getUidBySlot(slot);
    if (uid) {
      const isSelected = this.selected.has(uid);
      if (isSelected) {
        this.selected.delete(uid);
      } else {
        this.selected.add(uid);
      }
    }
  }

  selectAll() {
    this.selected.clear();
    this.slotToUid.forEach((uid) => {
      if (uid !== undefined) {
        this.selected.add(uid);
      }
    });
  }

  getSelected() {
    return this.selected;
  }

  // transform multiple

  beginTransform(pivot: Object3D) {
    this.origin.copy(pivot.position);
    this.startQuat.copy(pivot.quaternion);
    this.startScale.copy(pivot.scale);

    this.startSlots = [];
    for (const uid of this.selected) {
      const slot = this.getSlotByUid(uid);
      if (slot !== undefined) this.startSlots.push(slot);
    }
    this.startTransform = new Float32Array(this.startSlots.length * STRIDE);

    this.startSlots.forEach((slot, i) => {
      // lấy giá trị gốc, không snap, để instance không bị nhảy khi bắt đầu kéo
      this.mesh.getMatrixAt(slot, this._m);
      this._m.decompose(this._p, this._q, this._s);
      const o = i * STRIDE;
      this._p.toArray(this.startTransform!, o);
      this._q.normalize().toArray(this.startTransform!, o + 3);
      this._s.toArray(this.startTransform!, o + 7);
    });
    return this.startTransform;
  }

  updateTransform(mode: TransformControlsMode, pivot: Object3D) {
    this._dPos.copy(pivot.position).sub(this.origin);
    this._dQuat
      .copy(pivot.quaternion)
      .multiply(this._inv.copy(this.startQuat).invert())
      .normalize();
    this._dScale.copy(pivot.scale).divide(this.startScale);
    const sx = Math.max(this._dScale.x, MIN_SCALE);
    const sy = Math.max(this._dScale.y, MIN_SCALE);
    const sz = Math.max(this._dScale.z, MIN_SCALE);
    this._logD.set(Math.log(sx), Math.log(sy), Math.log(sz));
    const origin = this.origin;
    if (this.startTransform !== undefined) {
      for (let i = 0; i < this.startSlots.length; i++) {
        const slot = this.startSlots[i];
        if (slot !== undefined) {
          const o = i * STRIDE;

          this._p.fromArray(this.startTransform, o);
          this._q.fromArray(this.startTransform, o + 3);
          this._s.fromArray(this.startTransform, o + 7);
          switch (mode) {
            case "translate":
              this._p.add(this._dPos);
              break;

            case "rotate":
              this._p.sub(origin).applyQuaternion(this._dQuat).add(origin);
              this._q.premultiply(this._dQuat).normalize();
              break;
            case "scale": {
              this._p.sub(origin);
              this._p
                .set(this._p.x * sx, this._p.y * sy, this._p.z * sz)
                .add(origin);

              // đổi hệ số giãn từ trục world sang trục local của instance
              const e = this._m.makeRotationFromQuaternion(this._q).elements;
              this._s.x *= Math.exp(
                e[0] * e[0] * this._logD.x +
                  e[1] * e[1] * this._logD.y +
                  e[2] * e[2] * this._logD.z,
              );
              this._s.y *= Math.exp(
                e[4] * e[4] * this._logD.x +
                  e[5] * e[5] * this._logD.y +
                  e[6] * e[6] * this._logD.z,
              );
              this._s.z *= Math.exp(
                e[8] * e[8] * this._logD.x +
                  e[9] * e[9] * this._logD.y +
                  e[10] * e[10] * this._logD.z,
              );
              break;
            }
          }
          this._m.compose(this._p, this._q, this._s);
          this.mesh.setMatrixAt(slot, this._m);
        }
      }
    }
  }

  endTransform() {}

  getSlotByUid(uid: string) {
    return this.uidToSlot.get(uid);
  }

  getUidBySlot(slot: number) {
    return this.slotToUid[slot];
  }

  getValueInstanceBySlot(slot: number): InstanceType {
    const uid = this.getUidBySlot(slot);
    if (uid === undefined) return INIT_INSTANCE_NODE;
    this.mesh.getMatrixAt(slot, this._m);
    this._m.decompose(this._p, this._q, this._s);
    this._p.set(snap5(this._p.x), snap5(this._p.y), snap5(this._p.z));
    this._s.set(snap5(this._s.x), snap5(this._s.y), snap5(this._s.z));
    this._q.normalize();
    const color = this.mesh.getColorAt(slot).getHexString();
    const opacity = this.mesh.getOpacityAt(slot);

    return {
      uid,
      type: this.type,
      position: this._p.clone(),
      quaternion: this._q.clone(),
      rotation: quaternionToDegrees(this._q),
      scale: this._s.clone(),
      color: color,
      opacity: snap5(opacity),
    };
  }
}
