import type { SVGProps } from "react"
const BookIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    {...props}
  >
    <path
      fill="currentColor"
      d="M8 2a5 5 0 0 1 4 2.001A5 5 0 0 1 16 2h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-6a2 2 0 0 0-2 2 1 1 0 1 1-2 0 2 2 0 0 0-2-2H3a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h5ZM3 17h6c.708 0 1.397.189 2 .537V7a3 3 0 0 0-3-3H3v13ZM16 4a3 3 0 0 0-3 3v10.537A3.997 3.997 0 0 1 15 17h6V4h-5Z"
    />
  </svg>
)
export default BookIcon
