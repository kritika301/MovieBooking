import React from 'react'

function Loading() {
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm transition-opacity duration-200'
    role="status"
    aria-live='polite'
    aria-label='Loading'
    >
        <div className='flex flex-col items-center gap-4 bg-white p-8 rounded-2xl shadow-2xl'>
            <div className='relative'>
                <div className='h-12 w-12 rounded-full border-4 border-red-200 border-t-red-600 animate-spin drop-shadow'/>
                <div className='absolute inset-0 rounded-full animate-ping bg-red-100'/>
            </div>
            <p className='text-gray-600 font-medium'>Loading...</p>
        </div>
      
    </div>
  )
}

export default Loading;
