import React from 'react'
import { motion } from 'framer-motion'
import logo from '../assets/Images/logo.png'
const LogoData = [
  { src: logo, alt: 'logo-1' },
  { src: logo, alt: 'logo-2' },
  { src: logo, alt: 'logo-3' },
  { src: logo, alt: 'logo-4' },
  { src: logo, alt: 'logo-5' },
  { src: logo, alt: 'logo-6' },
  { src: logo, alt: 'logo-7' },

];
const ScrollingLogos = () => {
  return (
    <div className='w-full px-4 py-3 sm:px-6 sm:py-4'>
        {/* <h2 className='text-center text-xl text-white/70 my-5'></h2> */}
            <div className="flex relative overflow-hidden
                before:absolute before:left-0 before:top-0 before:z-10 before:h-full before:w-10
              before:bg-linear-to-r before:from-zinc-950 before:to-transparent before:content-['']
                after:absolute after:right-0 after:top-0 after:h-full after:w-10
              after:bg-linear-to-l after:from-zinc-950 after:to-transparent after:content-[''] opacity-45">
                <motion.div
                transition={{
                duration: 30,
                ease: "linear",
                repeat: Infinity,
                }}
                initial={{ x: 0 }}
                animate={{ x: "-50%" }}
                className="flex flex-none gap-8 pr-8 sm:gap-12 sm:pr-12 lg:gap-16 lg:pr-16"
                >
                {[...Array(2)].map((_, index) => (
                <React.Fragment key={index}>
                {LogoData.map(({ src, alt }) => (
                <img
                key={`${alt}-${index}`}
                src={src}
                alt={alt}
                className="h-6 w-auto flex-none sm:h-7 lg:h-8"
                />
                ))}
                </React.Fragment>
                ))}
                </motion.div>
            </div>
    </div>
  )
}

export default ScrollingLogos
