import { useEffect, useMemo, useRef } from "react";
import { type BufferGeometry, type Material } from "three";
import { InstancedMesh2 } from "@three.ez/instanced-mesh";
import "./extend";
import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useCanvasContext } from "../hooks/useCanvasContext";
import useCanvasStore from "../../stores/useCanvasStore";

type InstanceMeshProps = {
  type: string;
};

const CAPACITY = 100;

const InstanceMesh = ({ type }: InstanceMeshProps) => {
  const { meshes, materials } = useGLTF(`/models/${type}.glb`);
  const { editorService } = useCanvasContext();
  const ref = useRef<InstancedMesh2>(null);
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
    material.transparent = true;
    // material.transparent = true;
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
    if (event.shiftKey) {
      editorService.current.toogleSelect(type, slot);
    } else {
      editorService.current.selectOnly(type, slot);
    }
    const trs = editorService.current.getValueInstanceBySlot(type, slot);
    setTransform({ ...trs });
  };

  useEffect(() => {
    if (ref.current) {
      const mesh = ref.current;
      mesh.computeBVH();
      editorService.current.setMeshByKey(type, mesh);
    }
  }, [editorService, type]);

  if (!args) return null;

  return <instancedMesh2 args={args} onClick={onClick} ref={ref} />;
};

export default InstanceMesh;
