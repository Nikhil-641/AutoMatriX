"use client"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import 
{
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


import { toast } from "sonner"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from "react"
import {AvailableTriggers} from "../type"
import { Loader2 } from "lucide-react"

export function DialogDemo({
  open,
  setOpen,
  setReload,
}: {
  open: boolean
  setOpen: (v: boolean) => void,
  setReload: any,
}) {
    const [zapName, setZapName] = useState("Untitled Zap")
    const [zapDescription, setZapDescription] = useState("Untitled Description")
    const [loading, setLoading] = useState(false)
    const [trigger, setTrigger] = useState({id:"", name:""})
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <form>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create a Zap</DialogTitle>
            <DialogDescription>
              Automate your task by creating this zap.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name-1">Name</Label>
               <Input
                id="name-1"
                name="name"
                value={zapName}
                onChange={(e) => setZapName(e.target.value)}
              />
              <Label htmlFor="name-1">Description</Label>
               <Input
                id="name-1"
                name="name"
                value={zapDescription}
                onChange={(e) => setZapDescription(e.target.value)}
              />
            </div>
            <div className="grid gap-3">
              <Label htmlFor="name-1">Trigger</Label>
               <SelectDemo onValueChange={(value: string) => { const parsed = JSON.parse(value)
                                                                setTrigger({ id: parsed.id, name: parsed.name})}
                } />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" onClick={() => clickHandler({zapName, zapDescription, trigger, loading, setLoading, setOpen, setReload})}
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
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  )
}

function SelectDemo({onValueChange} : any) {
  return (
    <Select onValueChange={onValueChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select a Trigger" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Trigger</SelectLabel>
          {useTriggers().map( (avail_trig) => <SelectItem 
          value={JSON.stringify({ id: avail_trig.id, name: avail_trig.name})}>
            {avail_trig.name}</SelectItem>)}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

function useTriggers() : AvailableTriggers[]{
        
        const [triggers, setTriggers] = useState<AvailableTriggers[]>([]);
        const [error, setError] = useState<string | null>(null);
          
        useEffect(() => {
            const fetchTriggers = async () => {
            try {
                const res = await fetch("/api/triggers"); 
                if (!res.ok) {
                throw new Error(`Failed to fetch: ${res.statusText}`);
                }
                const data: AvailableTriggers[] = await res.json();
                setTriggers(data);
            } catch (err: any) {
                setError(err.message);
            }
            };
            fetchTriggers();
        }, []);

       return triggers;
    }


async function clickHandler({zapName, zapDescription, trigger, loading, setLoading, setOpen, setReload}: 
                        {zapName: string, zapDescription:string, trigger: {id:string, name:string}, loading:boolean, setLoading : any, setOpen: any, setReload: any}){
    setLoading(true)
    const response = await fetch("/api/zaps", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: zapName,
      description: zapDescription,
      trigger: trigger.name,
      trigger_id: trigger.id,
    }),
  });
  if (response.status==200){
    setLoading(false);
     toast("Zap has been created", {
          description: "✅ Add Actions to automate",
     })
     setReload(true)
  }
  else {
    setLoading(false);
     toast("Zap did not create", {
          description: "❌ Failed to create a zap due to internal issues",
     })
  }
  setOpen(false)
}