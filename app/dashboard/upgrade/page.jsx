"use client"
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

const features = [
    { name: 'Mock Interviews', free: '3 / month', pro: 'Unlimited' },
    { name: 'AI Generated Questions', free: true, pro: true },
    { name: 'Answer Feedback', free: true, pro: true },
    { name: 'Confidence Analyzer', free: false, pro: true },
    { name: 'Detailed Analytics', free: false, pro: true },
    { name: 'Question Bank Access', free: false, pro: true },
    { name: 'Interview History', free: '7 days', pro: 'Unlimited' },
    { name: 'Priority Support', free: false, pro: true },
    { name: 'Custom Job Roles', free: false, pro: true },
    { name: 'Export Feedback as PDF', free: false, pro: true },
]

const Cell = ({ value }) => {
    if (value === true) return <Check className='h-5 w-5 text-green-500 mx-auto' />
    if (value === false) return <X className='h-5 w-5 text-red-400 mx-auto' />
    return <span className='text-sm text-gray-600'>{value}</span>
}

export default function Upgrade() {
    const router = useRouter()

    return (
        <div className='p-10 max-w-4xl mx-auto'>
            <div className='text-center mb-10'>
                <h2 className='text-4xl font-bold text-primary'>Upgrade Your Plan</h2>
                <p className='text-gray-500 mt-2'>Get the most out of Intervionix with Pro</p>
            </div>

            {/* Pricing Cards */}
            <div className='grid grid-cols-2 gap-6 mb-10'>
                {/* Free */}
                <div className='border rounded-2xl p-6 flex flex-col gap-3'>
                    <h3 className='text-xl font-bold'>Free</h3>
                    <div className='flex items-end gap-1'>
                        <span className='text-4xl font-bold'>$0</span>
                        <span className='text-gray-400 mb-1'>/month</span>
                    </div>
                    <p className='text-sm text-gray-500'>Perfect for getting started</p>
                    <Button variant='outline' className='mt-2' disabled>
                        Current Plan
                    </Button>
                </div>

                {/* Pro */}
                <div className='border-2 border-primary rounded-2xl p-6 flex flex-col gap-3 relative overflow-hidden'>
                    <div className='absolute top-3 right-3 bg-primary text-white text-xs px-2 py-1 rounded-full'>
                        Popular
                    </div>
                    <h3 className='text-xl font-bold text-primary'>Pro</h3>
                    <div className='flex items-end gap-1'>
                        <span className='text-4xl font-bold text-primary'>$9.99</span>
                        <span className='text-gray-400 mb-1'>/month</span>
                    </div>
                    <p className='text-sm text-gray-500'>For serious interview prep</p>
                    <Button className='mt-2'>
                        Upgrade to Pro
                    </Button>
                </div>
            </div>

            {/* Comparison Table */}
            <div className='border rounded-2xl overflow-hidden'>
                <table className='w-full'>
                    <thead>
                        <tr className='bg-secondary'>
                            <th className='text-left p-4 font-semibold'>Feature</th>
                            <th className='text-center p-4 font-semibold'>Free</th>
                            <th className='text-center p-4 font-semibold text-primary'>Pro</th>
                        </tr>
                    </thead>
                    <tbody>
                        {features.map((feature, index) => (
                            <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-secondary/40'}>
                                <td className='p-4 text-sm font-medium'>{feature.name}</td>
                                <td className='p-4 text-center'><Cell value={feature.free} /></td>
                                <td className='p-4 text-center'><Cell value={feature.pro} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <p className='text-center text-xs text-gray-400 mt-6'>
                Cancel anytime. No questions asked.
            </p>
        </div>
    )
}