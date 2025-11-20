import React from 'react'
import Workflow from './workflow'
import {Zap} from '../type'


const Workflows = ({zap}: {zap: Zap}) => {
    return (
        <div className="relative flex flex-col gap-4">
        <section className="flex flex-col gap-4 m-2">
            <Workflow zap={zap}
            />
        </section>
    </div>
    )
}
export default Workflows