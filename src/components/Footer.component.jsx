import React from 'react'

const Footer = () => {
  return (
    <div className='flex justify-center rounded-t-3xl items-center p-3 flex-col text-white bg-gray-900 shadow-lg border border-gray-700 transition-all duration-500'>
        <div className='flex items-center gap-1 mb-1'>
            <span className='text-sm'>😏</span>
            <h6 className='text-xs font-semibold text-white'>
                Made with 💓 by DevWithRD
            </h6>
        </div>
        <p className='text-[10px] opacity-75 font-medium text-gray-300'>Copyright © 2025 BugSy.Ai.</p>
        <div className='flex items-center gap-1 mt-1 text-[10px] opacity-60 text-gray-400'>
            <span>Powered by</span>
            <span className='font-semibold text-cyan-300'>Google Gemini</span>
            <span>✨</span>
        </div>
    </div>
  )
}

export default Footer;