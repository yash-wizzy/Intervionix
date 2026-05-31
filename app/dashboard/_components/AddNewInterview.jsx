"use client"
import React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { chatSession } from "@/utils/GeminiAIModal"
import { Loader2 } from "lucide-react"
import { db } from "@/utils/db"
import { v4 as uuidv4 } from 'uuid';
import {useUser} from '@clerk/nextjs';
import moment from 'moment';
import { MockInterview } from "@/utils/schema";
import { useRouter } from "next/navigation";


function AddNewInterview() {
  const [openDialog, setOpenDialog] = React.useState(false)
  const [jobPosition, setJobPosition] = React.useState("")
  const [jobDesc, setJobDesc] = React.useState("")
  const [jobExperience, setJobExperience] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [JSONResponse, setJSONResponse] = React.useState("");
  const router=useRouter();
  const{user}=useUser();

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log(jobPosition, jobDesc, jobExperience)

      const InputPrompt =
        "Job Position: " +
        jobPosition +
        ", Job Description: " +
        jobDesc +
        ", Years of Experience: " +
        jobExperience +
        ", Depending on Job Position, Job Description and job experience give strictly exactly" +
        process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT +
        " interview questions(not more than asked) along with answers. return only in valid JSON format."

      const result = await chatSession.sendMessage(InputPrompt)

      const MockJsonResp = result.response.text();
      
       console.log(JSON.parse(MockJsonResp))
       setJSONResponse(MockJsonResp);  
       
       if(MockJsonResp){
       const resp=await db.insert(MockInterview).
       values({
        mockId:uuidv4(),
        jsonMockResp:MockJsonResp,
        jobPosition:jobPosition,
        jobDesc:jobDesc,
        jobExperience:jobExperience,
        createdBy:user?.primaryEmailAddress?.emailAddress,
        createdAt: moment().format("DD-MM-YYYY"),
       }).returning({mockId:MockInterview.mockId});
       console.log("Inserted Id:",resp);
       if(resp){
       setOpenDialog(false);
       router.push('/dashboard/interview/'+resp[0]?.mockId)
      }
    }
    else{
        console.log("ERROR");
    }
      
    } catch (error) {
      console.error("Error generating interview:", error)
    }

    setLoading(false)
  }

  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all"
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="text-lg text-center">+ Add New</h2>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your job interview
            </DialogTitle>

            
          </DialogHeader>

          <form onSubmit={onSubmit}>
            <div>
              <h2 className="font-medium">
                Add details about your job position/role, job description and
                experience
              </h2>

              <div className="mt-5 my-3">
                <label>Job Role / Job Position</label>
                <Input
                  placeholder="Ex. Full Stack Developer"
                  required
                  onChange={(event) => setJobPosition(event.target.value)}
                />
              </div>

              <div className="my-3">
                <label>Job Description / Tech Stack</label>
                <Textarea
                  placeholder="Ex. React, NodeJS, Angular, Tensorflow"
                  required
                  onChange={(event) => setJobDesc(event.target.value)}
                />
              </div>

              <div className="my-3">
                <label>Years of experience</label>
                <Input
                  placeholder="Ex. 5"
                  type="number"
                  max="50"
                  required
                  onChange={(event) => setJobExperience(event.target.value)}
                />
              </div>
            </div>

            
            <div className="flex gap-5 justify-end mt-5">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>

              <Button type="submit" disabled={loading}>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="animate-spin h-4 w-4" />
                    Generating from AI
                  </div>
                ) : (
                  "Start Interview"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AddNewInterview