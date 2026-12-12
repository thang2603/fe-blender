import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import { Matrix4, Object3D, Quaternion, Vector3 } from "three";
import type { TransformMode } from "../../stores/type";
import type { InstanceEditor } from "./InstanceEditor";
import { MIN_SCALE, STRIDE } from "../constants/data";
import { snap5 } from "./helper";

type Group = {
  meshIndex: number;
  ids: Int32Array;
  start: Float64Array; // snapshot TRS lúc begin
};

type TRSPatch = {
  position?: Vector3;
  quaternion?: Quaternion;
  scale?: Vector3;
};

// Kết quả trả về cho undo/redo
export type TransformRecord = {
  meshIndex: number;
  ids: Int32Array;
  before: Float64Array;
  after: Float64Array;
};

export class GroupTransformer {
  private _m = new Matrix4();
  private _p = new Vector3();
  private _q = new Quaternion();
  private _s = new Vector3();
  private _logD = new Vector3();
  private _dPos = new Vector3();
  private _dScale = new Vector3();
  private _dQuat = new Quaternion();
  private _inv = new Quaternion();

  private groups: Group[] = [];
  private meshes: InstancedMesh2[] = [];

  // trạng thái pivot lúc bắt đầu
  private origin = new Vector3();
  private startQuat = new Quaternion();
  private startScale = new Vector3(1, 1, 1);

  private active = false;

  updateOnly(
    meshes: InstancedMesh2[],
    instanceEditor: InstanceEditor,
    pivot: Object3D,
    type: string,
    uid: string,
    patch: TRSPatch,
  ) {
    const typeByIndex = instanceEditor.getTypeByIndex();
    const indexMesh = typeByIndex.get(type);
    if (indexMesh === undefined) return;
    const slot = instanceEditor.getSlot(indexMesh, uid);
    if (slot === undefined) return;
    const mesh = meshes[indexMesh];
    mesh.getMatrixAt(slot, this._m);
    this._m.decompose(this._p, this._q, this._s);
    if (patch.position) this._p.copy(patch.position.clone());
    if (patch.quaternion) this._q.copy(patch.quaternion.clone()).normalize();
    if (patch.scale) {
      this._s.set(
        Math.max(patch.scale.x, 1e-4), // tránh ma trận suy biến
        Math.max(patch.scale.y, 1e-4),
        Math.max(patch.scale.z, 1e-4),
      );
    }
    this._m.compose(this._p, this._q, this._s);
    mesh.setMatrixAt(slot, this._m);
    mesh?.bvh?.move(slot);
    pivot.position.copy(this._p.clone());
    pivot.quaternion.identity();
    pivot.scale.set(1, 1, 1);
  }

  begin(
    meshes: InstancedMesh2[],
    instanceEditor: InstanceEditor,
    pivot: Object3D,
  ) {
    this.meshes = meshes;
    this.origin.copy(pivot.position);
    this.startQuat.copy(pivot.quaternion);
    this.startScale.copy(pivot.scale);

    this.groups = [];
    const selectedIds = instanceEditor.getSelectedIds();
    const length = selectedIds.length;
    for (let i = 0; i < length; i++) {
      const mesh = meshes[i];
      const set = selectedIds[i];
      if (!mesh || set.size === 0) continue;

      const ids = new Int32Array(set.size);
      const start = new Float64Array(set.size * STRIDE);

      let k = 0;
      for (const uid of set) {
        const id = instanceEditor.getSlot(i, uid);
        if (id === undefined) continue;
        ids[k] = id;
        mesh.getMatrixAt(id, this._m);
        this._m.decompose(this._p, this._q, this._s);
        this._p.set(snap5(this._p.x), snap5(this._p.y), snap5(this._p.z));
        this._s.set(snap5(this._s.x), snap5(this._s.y), snap5(this._s.z));
        this._q.normalize();
        this._p.toArray(start, k * STRIDE);
        this._q.normalize().toArray(start, k * STRIDE + 3);
        this._s.toArray(start, k * STRIDE + 7);
        k++;
      }
      this.groups.push({ meshIndex: i, ids, start });
    }

    this.active = this.groups.length > 0;
    return this.active;
  }

  /** Gọi mỗi frame: tính delta từ pivot rồi áp lên nhóm */
  updateFromPivot(mode: TransformMode, pivot: Object3D) {
    if (!this.active) return;

    this._dPos.copy(pivot.position).sub(this.origin);
    this._dQuat
      .copy(pivot.quaternion)
      .multiply(this._inv.copy(this.startQuat).invert())
      .normalize();
    this._dScale.copy(pivot.scale).divide(this.startScale);

    this.update(mode, this._dPos, this._dQuat, this._dScale);
  }

  update(
    mode: TransformMode,
    dPos: Vector3,
    dQuat: Quaternion,
    dScale: Vector3,
  ) {
    if (!this.active) return;

    const sx = Math.max(dScale.x, MIN_SCALE);
    const sy = Math.max(dScale.y, MIN_SCALE);
    const sz = Math.max(dScale.z, MIN_SCALE);
    this._logD.set(Math.log(sx), Math.log(sy), Math.log(sz));

    const origin = this.origin;

    for (const { meshIndex, ids, start } of this.groups) {
      const mesh = this.meshes[meshIndex];
      if (!mesh) continue;

      for (let k = 0; k < ids.length; k++) {
        const o = k * STRIDE;
        this._p.fromArray(start, o);
        this._q.fromArray(start, o + 3);
        this._s.fromArray(start, o + 7);

        switch (mode) {
          case "translate":
            this._p.add(dPos);
            break;

          case "rotate":
            this._p.sub(origin).applyQuaternion(dQuat).add(origin);
            this._q.premultiply(dQuat).normalize();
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
        mesh.setMatrixAt(ids[k], this._m);
      }
    }
  }

  /** Gọi lúc mouseUp: cập nhật BVH, trả về dữ liệu before/after cho undo */
  end(pivot: Object3D): TransformRecord[] {
    const records: TransformRecord[] = [];
    pivot.quaternion.identity();
    pivot.scale.set(1, 1, 1);
    for (const { meshIndex, ids, start } of this.groups) {
      const mesh = this.meshes[meshIndex] as InstancedMesh2;
      const after = new Float64Array(start.length);

      for (let k = 0; k < ids.length; k++) {
        mesh.getMatrixAt(ids[k], this._m);
        this._m.decompose(this._p, this._q, this._s);
        this._p.set(snap5(this._p.x), snap5(this._p.y), snap5(this._p.z));
        this._s.set(snap5(this._s.x), snap5(this._s.y), snap5(this._s.z));
        this._p.toArray(after, k * STRIDE);
        this._q.normalize().toArray(after, k * STRIDE + 3);
        this._s.toArray(after, k * STRIDE + 7);

        mesh.bvh?.move?.(ids[k]); // bỏ nếu version của bạn tự cập nhật BVH trong setMatrixAt
      }
      records.push({ meshIndex, ids, before: start, after });
    }

    this.groups = [];
    this.active = false;

    return records;
  }

  isActive() {
    return this.active;
  }
}
