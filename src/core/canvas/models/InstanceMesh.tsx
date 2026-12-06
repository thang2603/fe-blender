import { useMemo } from "react";
import { type BufferGeometry, type Material } from "three";
import type { InstancedMesh2 } from "@three.ez/instanced-mesh";
import "./extend";
import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useCanvasContext } from "../hooks/useCanvasContext";
import type { Mesh2 } from "../../stores/type";
import useCanvasStore from "../../stores/useCanvasStore";

type InstanceMeshProps = {
  type: string;
  indexMesh: number;
};

const CAPACITY = 100;

const InstanceMesh = ({ type, indexMesh }: InstanceMeshProps) => {
  const { meshes, materials } = useGLTF(`/models/${type}.glb`);
  const { instancesRef, pivotRef, instanceEditorRef } = useCanvasContext();
  const setTransform = useCanvasStore((state) => state.setTransform);

  const scene = useMemo(() => {
    if (!meshes || !materials) return null;
    const geometry = Object.values(meshes).find((m) => m.isMesh)?.geometry as
      | BufferGeometry
      | undefined;
    const material = Object.values(materials).find((m) => m.isMaterial) as
      | Material
      | undefined;
    if (!geometry || !material) return null;
    return { geometry, material };
  }, [meshes, materials]);

  // Không createEntities: tiết kiệm RAM / GC khi số lượng lớn
  const args = useMemo(
    () =>
      scene
        ? ([
            scene.geometry.clone(),
            scene.material.clone(),
            { capacity: CAPACITY },
          ] as ConstructorParameters<typeof InstancedMesh2>)
        : null,
    [scene],
  );

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const slot = event.instanceId;

    if (slot === undefined) return;
    console.log(slot);
    const meshesList = instancesRef.current as InstancedMesh2[];
    if (!meshesList[indexMesh]) return;
    const uid = instanceEditorRef.current.getUid(indexMesh, slot);

    console.log(uid);
    if (!uid) return;
    if (event.shiftKey) {
      instanceEditorRef.current.setSelected(indexMesh, uid);
    } else {
      instanceEditorRef.current.selectOnly(indexMesh, uid);
    }
    console.log("onClick", event);
    // Đặt pivot ở tâm nhóm đang chọn, reset rotation/scale của pivot
    const pivot = pivotRef.current;
    const center = instanceEditorRef.current.getCenter(meshesList);
    pivot.position.copy(center);
    pivot.quaternion.identity();
    pivot.scale.set(1, 1, 1);
    const trs = instanceEditorRef.current.getTrsBySlot(
      indexMesh,
      meshesList[indexMesh],
      slot,
    );

    setTransform({
      id: uid,
      indexMesh,
      position: trs.position.clone(),
      quaternion: trs.quaternion.clone(),
      scale: trs.scale.clone(),
      color: "#0000000",
      opacity: 1,
    });
  };

  if (!args) return null;

  return (
    <instancedMesh2
      args={args}
      onClick={onClick}
      ref={(el) => {
        instancesRef.current[indexMesh] = el as Mesh2;
      }}
    />
  );
};

export default InstanceMesh;
