"use client"
import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import React, { useEffect, useState, use } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronsUpDown, Eye, Mic, PauseCircle, Smile, Brain } from 'lucide-react'
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';

// Score color helper
const getScoreColor = (score, max = 10) => {
  const pct = (score / max) * 100;
  if (pct >= 70) return 'text-green-600';
  if (pct >= 40) return 'text-yellow-600';
  return 'text-red-600';
}

const getScoreBg = (score, max = 10) => {
  const pct = (score / max) * 100;
  if (pct >= 70) return 'bg-green-50 border-green-200';
  if (pct >= 40) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
}

// Progress bar component
const ScoreBar = ({ label, value, max, icon }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className='flex flex-col gap-1'>
      <div className='flex justify-between text-sm'>
        <span className='flex gap-1 items-center text-gray-600'>{icon} {label}</span>
        <span className={`font-bold ${getScoreColor(value, max)}`}>{value}/{max}</span>
      </div>
      <div className='w-full bg-gray-200 rounded-full h-2'>
        <div
          className={`h-2 rounded-full ${pct >= 70 ? 'bg-green-500' : pct >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

const Feedback = ({ params }) => {
  const { interviewId } = use(params);
  const [feedbackList, setFeedbackList] = useState([]);
  const [overallRating, setOverallRating] = useState(0);
  const [overallConfidence, setOverallConfidence] = useState({
    confidenceScore: 0,
    eyeContact: 0,
    speakingPace: 0,
    pauseFrequency: 0,
    facialConfidence: 0,
  });
  const router = useRouter();

  useEffect(() => {
    if (interviewId) GetFeedback();
  }, []);

  const GetFeedback = async () => {
    const result = await db.select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, interviewId))
      .orderBy(UserAnswer.id);

    setFeedbackList(result);

    // Compute overall answer rating
    if (result.length > 0) {
      const avgRating = result.reduce((sum, item) => sum + (parseFloat(item.rating) || 0), 0) / result.length;
      setOverallRating(Math.round(avgRating * 10) / 10);

      // Compute overall confidence averages
      const avgConfidence = {
        confidenceScore: Math.round(result.reduce((s, i) => s + (parseFloat(i.confidenceScore) || 0), 0) / result.length),
        eyeContact: Math.round(result.reduce((s, i) => s + (parseFloat(i.eyeContact) || 0), 0) / result.length),
        speakingPace: Math.round(result.reduce((s, i) => s + (parseFloat(i.speakingPace) || 0), 0) / result.length),
        pauseFrequency: Math.round(result.reduce((s, i) => s + (parseFloat(i.pauseFrequency) || 0), 0) / result.length),
        facialConfidence: Math.round(result.reduce((s, i) => s + (parseFloat(i.facialConfidence) || 0), 0) / result.length),
      };
      setOverallConfidence(avgConfidence);
    }
  };

  // Generate confidence recommendation text
  const getConfidenceRecommendations = () => {
    const tips = [];
    if (overallConfidence.eyeContact < 60)
      tips.push("👁 Maintain more eye contact with the camera to appear more confident.");
    if (overallConfidence.speakingPace < 100 || overallConfidence.speakingPace > 170)
      tips.push("🎤 Aim for a speaking pace of 120–160 words per minute for clarity.");
    if (overallConfidence.pauseFrequency > 5)
      tips.push("⏸ Reduce filler pauses — practice answering without long hesitations.");
    if (overallConfidence.facialConfidence < 5)
      tips.push("😊 Work on facial expressiveness — relaxed brows and natural expressions convey confidence.");
    if (tips.length === 0)
      tips.push("✅ Great job! Your confidence metrics are strong across all areas.");
    return tips;
  };

  return (
    <div className='p-10'>
      <h2 className='text-3xl font-bold text-green-600'>Congratulations!</h2>
      <h2 className='font-bold text-2xl'>Here is your interview feedback</h2>

      {feedbackList?.length === 0 ? (
        <h2 className='font-bold text-lg text-green-500'>No interview Feedback</h2>
      ) : (
        <>
          {/* Overall Scores */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-5 my-6'>

            {/* Answer Rating */}
            <div className='p-5 border rounded-lg'>
              <h2 className='font-bold text-lg mb-3'>📝 Answer Quality</h2>
              <div className='flex items-center gap-3'>
                <span className={`text-4xl font-bold ${getScoreColor(overallRating)}`}>
                  {overallRating}
                </span>
                <span className='text-gray-400 text-2xl'>/10</span>
              </div>
              <p className='text-sm text-gray-500 mt-2'>Average rating across all answers</p>
            </div>

            {/* Confidence Score */}
            <div className='p-5 border rounded-lg'>
              <h2 className='font-bold text-lg mb-3'>🧠 Overall Confidence</h2>
              <div className='flex items-center gap-3'>
                <span className={`text-4xl font-bold ${getScoreColor(overallConfidence.confidenceScore)}`}>
                  {overallConfidence.confidenceScore}
                </span>
                <span className='text-gray-400 text-2xl'>/10</span>
              </div>
              <p className='text-sm text-gray-500 mt-2'>Based on eye contact, pace, pauses & facial cues</p>
            </div>
          </div>

          {/* Confidence Breakdown */}
          <div className='p-5 border rounded-lg mb-6'>
            <h2 className='font-bold text-lg mb-4'>📊 Confidence Breakdown</h2>
            <div className='flex flex-col gap-4'>
              <ScoreBar label="Eye Contact" value={overallConfidence.eyeContact} max={100} icon={<Eye className='h-4 w-4'/>} />
              <ScoreBar label="Speaking Pace (WPM)" value={Math.min(overallConfidence.speakingPace, 200)} max={200} icon={<Mic className='h-4 w-4'/>} />
              <ScoreBar label="Facial Confidence" value={overallConfidence.facialConfidence} max={10} icon={<Smile className='h-4 w-4'/>} />
              <div className='flex flex-col gap-1'>
                <div className='flex justify-between text-sm'>
                  <span className='flex gap-1 items-center text-gray-600'><PauseCircle className='h-4 w-4'/> Pauses</span>
                  <span className={`font-bold ${overallConfidence.pauseFrequency <= 3 ? 'text-green-600' : overallConfidence.pauseFrequency <= 6 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {overallConfidence.pauseFrequency} pauses
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className='p-5 border rounded-lg bg-blue-50 border-blue-200 mb-6'>
            <h2 className='font-bold text-lg mb-3 flex gap-2 items-center'>
              <Brain className='h-5 w-5 text-primary'/> Confidence Recommendations
            </h2>
            <div className='flex flex-col gap-2'>
              {getConfidenceRecommendations().map((tip, i) => (
                <p key={i} className='text-sm text-gray-700 p-2 bg-white rounded-lg border'>{tip}</p>
              ))}
            </div>
          </div>

          <h2 className='text-sm text-gray-500 mb-3'>
            Find below interview questions with correct answers, your answer and feedback for improvements
          </h2>

          {/* Per Question Collapsible */}
          {feedbackList.map((item, index) => (
            <Collapsible key={index} className='mt-4'>
              <CollapsibleTrigger className='p-2 flex justify-between bg-secondary rounded-lg my-2 text-left gap-7 w-full'>
                {item.question} <ChevronsUpDown className='h-4 w-4 shrink-0' />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className='flex flex-col gap-2 p-2'>

                  {/* Answer feedback */}
                  <h2 className='text-red-500 p-2 border rounded-lg'>
                    <strong>Rating: </strong>{item.rating}
                  </h2>
                  <h2 className='p-2 border rounded-lg bg-red-50 text-sm text-red-900'>
                    <strong>Your Answer: </strong>{item.userAns}
                  </h2>
                  <h2 className='p-2 border rounded-lg bg-green-50 text-sm text-green-900'>
                    <strong>Correct Answer: </strong>{item.correctAns}
                  </h2>
                  <h2 className='p-2 border rounded-lg bg-blue-50 text-sm text-primary'>
                    <strong>Feedback: </strong>{item.feedback}
                  </h2>

                  {/* Per question confidence */}
                  {item.confidenceScore && (
                    <div className={`p-3 border rounded-lg ${getScoreBg(item.confidenceScore)}`}>
                      <h3 className='font-bold text-sm mb-2'>🧠 Confidence for this answer</h3>
                      <div className='grid grid-cols-2 md:grid-cols-4 gap-2 text-xs'>
                        <div className='text-center p-2 bg-white rounded-lg border'>
                          <p className='text-gray-500'>Confidence</p>
                          <p className={`font-bold text-lg ${getScoreColor(item.confidenceScore)}`}>{item.confidenceScore}/10</p>
                        </div>
                        <div className='text-center p-2 bg-white rounded-lg border'>
                          <p className='text-gray-500'>Eye Contact</p>
                          <p className={`font-bold text-lg ${getScoreColor(item.eyeContact, 100)}`}>{item.eyeContact}%</p>
                        </div>
                        <div className='text-center p-2 bg-white rounded-lg border'>
                          <p className='text-gray-500'>Pace (WPM)</p>
                          <p className={`font-bold text-lg ${getScoreColor(Math.min(item.speakingPace, 160), 160)}`}>{item.speakingPace}</p>
                        </div>
                        <div className='text-center p-2 bg-white rounded-lg border'>
                          <p className='text-gray-500'>Pauses</p>
                          <p className={`font-bold text-lg ${item.pauseFrequency <= 3 ? 'text-green-600' : item.pauseFrequency <= 6 ? 'text-yellow-600' : 'text-red-600'}`}>{item.pauseFrequency}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          ))}
        </>
      )}

      <Button className='mt-5' onClick={() => router.replace('/dashboard')}>Go Home</Button>
    </div>
  );
}

export default Feedback;