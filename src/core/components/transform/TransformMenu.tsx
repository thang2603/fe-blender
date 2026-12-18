import { Box, Flex, Text, TextField } from "@radix-ui/themes";
import useCanvasStore from "../../stores/useCanvasStore";
import { useCanvasContext } from "../../canvas/hooks/useCanvasContext";
import { Euler, MathUtils } from "three";
import { INIT_QUATERNION } from "../../canvas/constants/data";

const _euler = new Euler();
const TransformMenu = () => {
  const setTransform = useCanvasStore((state) => state.setTransform);
  const transform = useCanvasStore((state) => state.transform);
  // const [rotation, setRotation] = useState({ x: 0, y: 0, z: 0 });
  const { pivotRef, instancesRef, transformRef, instanceEditorRef } =
    useCanvasContext();

  const handleChangePosition = (val: number, field: "x" | "y" | "z") => {
    if (!instanceEditorRef.current.isSelectedOnly()) return;
    const newCenter = transform.position.clone();

    const pivot = pivotRef.current;
    if (!pivot) return;
    switch (field) {
      case "x":
        newCenter.setX(val);
        break;
      case "y":
        newCenter.setY(val);
        break;
      case "z":
        newCenter.setZ(val);
        break;
      default:
        break;
    }
    pivot.position.copy(newCenter.clone());

    const newTrs = {
      ...transform,
      position: newCenter,
    };
    transformRef.current.updateOnly(
      instancesRef.current,
      instanceEditorRef.current,
      pivot,
      newTrs.type,
      newTrs.id,
      { position: newCenter },
    );
    setTransform(newTrs);
  };

  const handleChangeQuaternion = (val: number, field: "x" | "y" | "z") => {
    if (!instanceEditorRef.current.isSelectedOnly()) return;
    if (!Number.isFinite(val)) return;
    const newQuat = transform.quaternion.clone();
    newQuat[field] = val;
    if (newQuat.lengthSq() < 1e-8) return; // tránh quaternion 0 gây NaN khi normalize
    newQuat.normalize();
    const pivot = pivotRef.current;
    const newRotation = transform.rotation.clone();
    switch (field) {
      case "x":
        newRotation.setX(val);
        break;
      case "y":
        newRotation.setY(val);
        break;
      case "z":
        newRotation.setZ(val);
        break;
      default:
        break;
    }
    const q = INIT_QUATERNION.clone().setFromEuler(
      _euler.set(
        newRotation.x * MathUtils.DEG2RAD,
        newRotation.y * MathUtils.DEG2RAD,
        newRotation.z * MathUtils.DEG2RAD,
        "XYZ",
      ),
    );

    transformRef.current.updateOnly(
      instancesRef.current,
      instanceEditorRef.current,
      pivot,
      transform.type,
      transform.id,
      { quaternion: q.clone() },
    );

    setTransform({
      ...transform,
      quaternion: q.clone(),
      rotation: newRotation.clone(),
    });
  };

  const handleChangeScale = (val: number, field: "x" | "y" | "z") => {
    if (!instanceEditorRef.current.isSelectedOnly()) return;
    const newScale = transform.scale.clone();
    const pivot = pivotRef.current;
    if (!pivot) return;
    switch (field) {
      case "x":
        newScale.setX(val);
        break;
      case "y":
        newScale.setY(val);
        break;
      case "z":
        newScale.setZ(val);
        break;
      default:
        break;
    }
    const newTrs = {
      ...transform,
      scale: newScale,
    };
    transformRef.current.updateOnly(
      instancesRef.current,
      instanceEditorRef.current,
      pivot,
      newTrs.type,
      newTrs.id,
      { scale: newScale.clone() },
    );
    setTransform({
      ...transform,
      scale: newScale.clone(),
    });
  };

  return (
    <Box
      maxWidth="200px"
      className="absolute top-40 right-4 bg-white rounded p-2"
    >
      <Flex>
        <Text size={"2"} weight={"medium"}>
          Transform
        </Text>
      </Flex>
      <Flex className="flex-col gap-1">
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Position</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            value={transform.position.x}
            onChange={(e) => handleChangePosition(Number(e.target.value), "x")}
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            value={transform.position.y}
            onChange={(e) => handleChangePosition(Number(e.target.value), "y")}
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            value={transform.position.z}
            onChange={(e) => handleChangePosition(Number(e.target.value), "z")}
          />
        </Flex>
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Rotation</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            step={1}
            value={transform.rotation.x}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "x")
            }
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            step={1}
            value={transform.rotation.y}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "y")
            }
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            step={1}
            value={transform.rotation.z}
            onChange={(e) =>
              handleChangeQuaternion(Number(e.target.value), "z")
            }
          />
        </Flex>
        <Flex className="flex flex-col gap-0.5">
          <Text size={"1"}>Scale</Text>
          <TextField.Root
            size="1"
            placeholder="X"
            type="number"
            step={0.1}
            min={0}
            value={transform.scale.x}
            onChange={(e) => handleChangeScale(Number(e.target.value), "x")}
          />
          <TextField.Root
            size="1"
            placeholder="Y"
            type="number"
            step={0.1}
            min={0}
            value={transform.scale.y}
            onChange={(e) => handleChangeScale(Number(e.target.value), "y")}
          />
          <TextField.Root
            size="1"
            placeholder="Z"
            type="number"
            step={0.1}
            min={0}
            value={transform.scale.z}
            onChange={(e) => handleChangeScale(Number(e.target.value), "z")}
          />
        </Flex>
        <Flex className="items-center gap-2">
          <Text size={"1"}>Color</Text>
          <input type="color" />
        </Flex>
      </Flex>
    </Box>
  );
};

export default TransformMenu;
