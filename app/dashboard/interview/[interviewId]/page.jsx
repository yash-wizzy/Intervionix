"use client"
import React from 'react'
import Link from "next/link"
import { useState, useEffect } from 'react'
import { db } from "@/utils/db"
import { MockInterview } from "@/utils/schema"
import { eq } from "drizzle-orm"
import { useParams } from 'next/navigation'
import { Lightbulb, WebcamIcon } from "lucide-react"
import Webcam from 'react-webcam'
import {Button} from '@/components/ui/button'

function Interview(){
    const params=useParams();
    const [interviewData,setInterviewData]=useState();
    const [webCamEnabled,setWebCamEnabled]=useState(false);
    useEffect(()=>{
        console.log(params.interviewId)
        GetInterviewDetails();
    },[])

    const GetInterviewDetails=async ()=>{
        const result=await db.select().from(MockInterview)
        .where(eq(MockInterview.mockId,params.interviewId))

        setInterviewData(result[0]);
    }
    return (
        <div className='my-10 flex justify-center flex-col items-center'>
            <h2 className='font-bold text-2xl'>Let's Get Started</h2>
             <div className='grid grid-cols-1 md:grid-cols-2 gap-10'>
                
            <div className='flex flex-col my-5 gap-5'>
                <div className='flex flex-col p-5 border rounded-lg gap-5'>
                <h2 className='text-lg'><strong>Job Role/Job Position:</strong>{interviewData?.jobPosition}</h2>
                <h2 className='text-lg'><strong>Job Description/tech Stack:</strong>{interviewData?.jobDesc}</h2>
                <h2 className='text-lg'><strong>Years of Experience:</strong>{interviewData?.jobExperience}</h2>
                </div>
                <div className=' p-5 border rounded-lg border-yellow-200 bg-yellow-100'>
                    <h2 className='flex gap-2 items-center'><Lightbulb/> <strong>Information</strong></h2>
                    <h2>{process.env.NEXT_PUBLIC_INFO}</h2>
                </div>
            </div>
            <div className='flex flex-col items-center'> 
                {webCamEnabled?<Webcam
                 onUserMedia={()=>setWebCamEnabled(true)}
                 onUserMediaError={()=>setWebCamEnabled(false)}
                 mirrored={true}
                 style={{
                    height:400,
                    width:400
                 }}
                />
                :
                <>
                <WebcamIcon className='h-72 my-7 border rounded-lg w-full p-20 bg-secondary'/>
                <Button className='text-md' onClick={()=>setWebCamEnabled(true)}>Enable Web Cam and Microphone</Button>
                </>
                }
            </div>
            <div className='flex flex-col items-center'> 
            <Link href={'/dashboard/interview/'+params.interviewId+'/start'}>
                <Button>Start Interview</Button>
            </Link>
            </div>
             </div>

            
        </div>

      
    )
}

export default Interview