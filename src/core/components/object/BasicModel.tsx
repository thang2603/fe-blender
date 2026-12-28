import { toast } from "sonner";
import useCanvasStore from "../../stores/useCanvasStore";
import {
  INIT_INSTANCE_NODE,
  INSTANCE_TYPES,
} from "../../../library/constants/data";

const BasicModel = () => {
  const setListAddObjects = useCanvasStore((state) => state.setListAddObjects);

  const handleCopy = (type: string) => {
    const obj = {
      ...INIT_INSTANCE_NODE,
      id: "1",
      type,
    };
    setListAddObjects({ [type]: [obj] });
    toast.success("Copy successfully", { duration: 500 });
  };

  return (
    <div>
      <p className="font-medium">BASIC MODEL</p>
      <div className="pb-2.5 border-b-2 grid-cols-2 grid gap-1">
        {INSTANCE_TYPES?.map((item) => (
          <div
            key={item.type}
            className="p-2 border rounded cursor-copy"
            onClick={() => handleCopy(item.type)}
          >
            <p>{item.type}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BasicModel;
