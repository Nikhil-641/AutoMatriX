"use client"
import React, { useEffect, useState } from 'react';

import Workflows from './_components';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import {Zap} from './type';
import { DialogDemo } from './_components/drawer';

function useZaps(reload: boolean, setReload : any){
        const [loading, setLoading] = useState(true);
        const [zaps, setZaps] = useState<Zap[]>([]);
        const [error, setError] = useState<string | null>(null);

        useEffect(() => {
            const fetchZaps = async () => {
            try {
                setLoading(true);
                const res = await fetch("/api/zaps"); 
                if (!res.ok) {
                throw new Error(`Failed to fetch: ${res.statusText}`);
                }
                const data: Zap[] = await res.json();
                setZaps(data);
                setReload(false)
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
            };
            fetchZaps();
        }, [reload]);

        return { loading, zaps } ;
    }
    const Page = () => {
    const [open, setOpen] = React.useState(false);
    const [reload, setReload] = useState(false);
    const {loading, zaps} = useZaps(reload, setReload);
    return(
        <div className="flex flex-col gap-4 relative">
            <div className = "text-4xl sticky top-0 z-[10] p-6 bg-background/50 backdrop-blur-lg flex items-center border-b justify-between">
            <h1>
            Workflows
            </h1>
            <Button onClick={() => setOpen(true)}
                    type="submit"
                    className="self-start hover:bg-[#2F006B] hover:text-white "
                    >
                    Create Flow
            </Button>
            </div>
           {loading ? (
                <div className="text-center">Loading Zaps...</div>
                ) : (
                zaps.map((zap) => (
                    <Workflows zap={zap} />
                ))
            )}
            <DialogDemo open={open} setOpen={setOpen} setReload ={setReload}/>
        </div>
    )
}
export default Page
