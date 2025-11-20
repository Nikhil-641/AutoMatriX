
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { AvailableActions } from "../type"
import { useEffect, useState } from "react"
import { Loader2, Plus } from "lucide-react"
import { toast } from "sonner"
import { DiscordSelector, EmailSelector, SolanaSelector } from "./Selectors"

export function SheetDemo({open, setOpen, zapId, setReload}: { open: boolean
  setOpen: (v: boolean) => void, zapId: string, setReload:any}) {
    
  const [action, setAction] = useState({id: "", name: ""})
  const [loading, setLoading] = useState(false)
  const [metadata, setMetadata] = useState("")
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <div className="border-2 rounded-md bg-orange-500 px-2 py-1" ><Plus/></div>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Add Action</SheetTitle>
          <SheetDescription>
            Add Event and save
          </SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-6 px-4 mt-4">
         <div className="grid gap-3 mb-4">
                       <Label htmlFor="name-1">Action</Label>
                        <SelectDemo onValueChange={(value: string) => { const parsed = JSON.parse(value)
                                                                         setAction({ id: parsed.id, name: parsed.name })}
                         } />
        </div>
        </div>
        {action.name == "email" ? <EmailSelector setMetadata = {setMetadata} /> : 
        action.name == "solana" ? <SolanaSelector setMetadata = {setMetadata}/> : 
        action.name == "discord" ? <DiscordSelector setMetadata = {setMetadata}/> :
        null}
        <SheetFooter>
          <Button type="submit" onClick={() => clickHandler({action, loading, setLoading, zapId, setOpen, setReload, metadata})}
                    >
                    {loading ? (
                        <>
                        <Loader2 className="h-4 w-4 animate-spin"/>
                            Creating
                        </>
                        ) : (
                            'Save changes'
                        )}
            </Button>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}



function SelectDemo({onValueChange} : any) {
  return (
    <Select onValueChange={onValueChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select an Action" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Action</SelectLabel>
          {useActions().map( (avail_action) => <SelectItem 
          value={JSON.stringify({ id: avail_action.id, name: avail_action.name })}>{avail_action.name}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function useActions() : AvailableActions[]{
        
        const [actions, setActions] = useState<AvailableActions[]>([]);
        const [error, setError] = useState<string | null>(null);
          
        useEffect(() => {
            const fetchActions = async () => {
            try {
                const res = await fetch("/api/actions"); 
                if (!res.ok) {
                throw new Error(`Failed to fetch: ${res.statusText}`);
                }
                const data: AvailableActions[] = await res.json();
                setActions(data);
            } catch (err: any) {
                setError(err.message);
            }
            };
            fetchActions();
        }, []);

       return actions;
    }


async function clickHandler({action, loading, setLoading, zapId, setOpen, setReload, metadata}: 
                        {action: {id:string, name:string}, loading:boolean, setLoading : any, 
                        zapId: string, setOpen:any, setReload: any, metadata: any}){
    setLoading(true)
    const response = await fetch(`/api/actions?zapId=${zapId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: action.name,
      action_id: action.id,
      metadata: JSON.stringify(metadata),
    }),
  });
  if (response.status==200){
    setLoading(false);
    setReload(true);
     toast("Action has been created", {
          description: "✅ Publish to Automate",
     })
  }
  else {
    setLoading(false);
     toast("Action did not create", {
          description: "❌ Failed to create an action due to internal issues",
     })
  }
  setOpen(false)
}