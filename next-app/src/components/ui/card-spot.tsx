import {
  ActionType,
  AvailableActions,
  AvailableTriggers,
  TriggerType,
} from "@/app/(main)/(pages)/workflows/type";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { Delete, Dot, HeartPulse, Trash2Icon } from "lucide-react";
import Image from "next/image";

type Props = {
  value: ActionType | TriggerType
  serialNo: number;
  index: string;
  cellType: string
  deleteHandler: any
};

export function CardSpotlightDemo({ value, index, serialNo, cellType, deleteHandler }: Props) {
  return (
    <CardSpotlight className="h-8 w-[100%] hover:ring-1 flex justify-between">
      <div className="flex text-xl font-bold relative z-20 text-gray-800 dark:text-white items-center gap-2">
        {serialNo + ". " }
        <Image
          src={value.type.image}
          alt="Event"
          height={20}
          width={20}
          className="object-contain"
        />
        {value.type.name[0].toUpperCase() + value.type.name.substring(1)}
      </div>
      <div className="flex justify-between items-center gap-2 relative z-20">
        <div className="border-2 p-2 text-sm rounded-md font-bold text-gray-800 dark:text-white "> 
            {cellType} 
            </div>
        {cellType=="Action" ? 
          <Trash2Icon className="size-4 text-red-500" onClick={() => deleteHandler(value.id)} /> 
        : <HeartPulse className="size-4 text-red-500"/>}
        </div>
      {/* <div className="text-neutral-200 mt-4 relative z-20">
        Follow these steps to secure your account:
      </div> */}
    </CardSpotlight>
  );
}
