
import React, { useEffect, useState } from 'react'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import Image from 'next/image'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ActionType, Zap } from '../type'
import { useUser } from '@clerk/nextjs'
import { CopyButton } from './copy-url'
import { toast } from 'sonner'

const Workflow = ({zap} : {zap:Zap}) => {
    const {user}= useUser();
    const [userId, setDBUser] = useState("");
    const [enabled, setEnabled] = useState(zap.isPublished)
    useEffect(() => {   
        const fetchUser = async() => {
             if (!user?.id) return;
            const res = await fetch(`/api/user?clerkId=${user.id}`)
            const data = await res.json()
            setDBUser(data.userId)
        }
        fetchUser()
    }, [user])
    return <Card className="flex w-full items-center justify-between">
        <CardHeader className="flex flex-col gap-4">
            <Link href = {`/workflows/editor/${zap.id}`}>
            <div className="flex flex-col gap-1">
                <div className="flex gap-10 items-center">
                    <div className = "flex items-center">
                    <Image 
                        src="/thunder.png"
                        alt="Email"
                        height={30}
                        width={30}
                        className="object-contain"
                    />
                    <CardTitle className="text-lg">{zap.name}</CardTitle>
                    </div>
                <div className="flex flex-row gap-2 p-1">
                    {/* on basis of actions display */}
                    <Image
                        src={zap.trigger.type.image}
                        alt="Trigger"
                        height={25}
                        width={25}
                        className="object-contain "
                        key={5}
                    />
                    {zap.actions.map((val, ind) => <Image 
                        src={val.type.image}
                        alt="Action"
                        height={25}
                        width={25}
                        className="object-contain "
                        key={ind+2}
                    />)}
                </div>
                </div>
                <CardDescription className="text-gray-400 text-sm pl-2">{zap.description}</CardDescription>
                </div>
                
            </Link>
        </CardHeader>
        <div className="flex items-center gap-2 p-4">
            <CopyButton userId = {userId} zapId = {zap.id}/>
            <Label
                htmlFor="airplacne-mode"
                className="text-muted-foreground"
            >
                On
            </Label>
            <Switch
                id="airpane-mode"
                checked={enabled}
                onClick={() => onPublishFlow(zap.id, enabled, setEnabled)}
            />
        </div>
    </Card>
}
export default Workflow



async function onPublishFlow(zapId: string, enabled: boolean, setEnabled: any){
    const res = await fetch("/api/zaps", {
        method:"PUT",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            zapId: zapId,
            isPublished: !enabled,
        }),
    })
    if(res.status == 200){
        if(enabled) toast("🟡 Zap disabled")
        else toast("✅ Zap enabled")
        setEnabled(!enabled)
    }
    else{
        toast("❌ Zap status did not update")
    }
}