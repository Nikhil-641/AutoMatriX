"use client"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { use, useEffect, useState } from "react"
import { ZapCell } from "../../_components/zapcell"
import { ActionType, AvailableActions, AvailableTriggers, TriggerType } from "../../type"
import { Loader2, Plus } from "lucide-react"
import { toast } from "sonner"
import { SheetDemo } from "../../_components/sheetAction"

type Props = {
  params: {
    editorId: string
  }
}

export default function EditorPage({ params }: Props) {
      const [events, setEvents] = useState<{actions: ActionType[], trigger:TriggerType}>({actions:[], trigger:{} as TriggerType});
      const [loading, setLoading] = useState(true)
      const [open, setOpen] = useState(false)
      const [reload, setReload] = useState(false)

       useEffect(() => {
        const fetchData = async () => {
        const res = await fetch(`/api/editor?zapId=${params.editorId}`);
        const json = await res.json();
        setEvents(json);
        setLoading(false)
        setReload(false)
        };

        fetchData();
    }, [params.editorId, reload]);

      async function actionDeleter(actionId: string) {
        const res = await fetch("/api/actions", {
          method:"DELETE",
          headers: {
            "Content-Type":"application/json"
          },
          body: JSON.stringify({
              actionId: actionId,
          }),
        })
        if(res.status == 200){
          toast("Action Deleted")
          setReload(true)
        }
        else{
          toast("Action could not delete")
        }
      }
     
  return (
        !loading ? ( 
        <div className="flex flex-col justify-center items-center min-h-screen overflow-scroll gap-2">
            <ZapCell value={events.trigger} index={events.trigger.id} cellType="Trigger" serialNo={1}
            actionDeleter={actionDeleter}/>
            
            {events.actions.map((val, ind) => <ZapCell key={val.id} value = {val} index={val.id} cellType="Action" 
                                  actionDeleter={actionDeleter} serialNo={ind+2}></ZapCell>)}
            
             <div className="flex justify-center">
                <TooltipProvider>
                <Tooltip delayDuration={0}>
                    <TooltipTrigger>
                        <SheetDemo open={open} setOpen = {setOpen} zapId={params.editorId} setReload={setReload}/>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                        <p>Add Action</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
            </div>
        </div>
        
        )
        : <div className="flex flex-col justify-center items-center min-h-screen overflow-scroll"><Loader2/></div>
  )
}
