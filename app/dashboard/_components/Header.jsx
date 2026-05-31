"use client"
import { UserButton } from '@clerk/nextjs'
import Image from 'next/image'
import { usePathname } from 'next/navigation';
import Link from 'next/link'  // ← add this
import React, { useEffect } from 'react'

function Header() {
    const path = usePathname();

    return (
        <div className='flex p-4 items-center justify-between bg-secondary shadow-sm'>
            <Link href='/dashboard'>
                <Image src={'/logo.svg'} width={100} height={50} alt='logo' />
            </Link>
            <ul className='hidden md:flex gap-6'>
                <Link href='/dashboard'>
                    <li className={`hover:text-primary hover:font-bold transition-all cursor-pointer
                    ${path == '/dashboard' && 'text-primary font-bold'}`}>
                        Dashboard
                    </li>
                </Link>
                <Link href='/dashboard/upgrade'>
                    <li className={`hover:text-primary hover:font-bold transition-all cursor-pointer
                    ${path == '/dashboard/upgrade' && 'text-primary font-bold'}`}>
                        Upgrade
                    </li>
                </Link>
                <Link href='/dashboard/how'>
                    <li className={`hover:text-primary hover:font-bold transition-all cursor-pointer
                    ${path == '/dashboard/how' && 'text-primary font-bold'}`}>
                        How it Works?
                    </li>
                </Link>
            </ul>
            <UserButton />
        </div>
    )
}

export default Header