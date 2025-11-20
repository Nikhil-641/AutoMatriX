import { CardSpotlightDemo } from "@/components/ui/card-spot"
import { ActionType, AvailableActions, AvailableTriggers, TriggerType} from "../type"

type Props = {
    value: ActionType | TriggerType
    index: string
    cellType: string
    actionDeleter: any
    serialNo: number
}

export const ZapCell = ({value, index, serialNo, cellType, actionDeleter}: Props) => { 
    return <div className="w-[30%]">    
            <CardSpotlightDemo value={value} index={index} serialNo={serialNo} cellType={cellType} deleteHandler={actionDeleter}/>
        </div>
}

