"use client";
import dynamic from 'next/dynamic';
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import React, { useEffect, useState, use } from "react";  // ← add 'use'
import QuestionsSection from "./_components/QuestionsSection";
import { Button } from "@/components/ui/button";  // ← move ALL imports to top
import Link from "next/link";

// dynamic import AFTER all regular imports
const RecordAnswerSection = dynamic(
    () => import('./_components/RecordAnswerSection'),
    { ssr: false }
)

const StartInterview = ({ params }) => {
  const { interviewId } = use(params);  // ← unwrap params
  const [interViewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const hasFetched = React.useRef(false);

  useEffect(() => {
    GetInterviewDetails();
  }, [interviewId]);

  const GetInterviewDetails = async () => {
    const result = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.mockId, interviewId));

    const jsonMockResp = JSON.parse(result[0].jsonMockResp);
    console.log(jsonMockResp); // ← check what shape this actually is

    // Handle both cases: array directly, or nested under a key
    const questions = Array.isArray(jsonMockResp) 
        ? jsonMockResp 
        : jsonMockResp.questions || jsonMockResp.interview_questions || Object.values(jsonMockResp)[0];

    setMockInterviewQuestion(questions);
    setInterviewData(result[0]);
};

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interViewData}
        />
      </div>
      <div className="flex justify-end gap-6">
        {activeQuestionIndex > 0 && 
          <Button onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}>
            Previous Question
          </Button>}
        {activeQuestionIndex != mockInterviewQuestion?.length - 1 && 
          <Button onClick={() => setActiveQuestionIndex(activeQuestionIndex + 1)}>
            Next Question
          </Button>}
        {activeQuestionIndex == mockInterviewQuestion?.length - 1 &&
          <Link href={'/dashboard/interview/' + interViewData?.mockId + '/feedback'}>
            <Button>End Interview</Button>
          </Link>}
      </div>
    </div>
  );
};

export default StartInterview;