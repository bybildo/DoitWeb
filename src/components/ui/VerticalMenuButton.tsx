import React from "react";

interface VerticalMenuButtonProps {
  className?: string;
  iconStyle?: string;
  icon: React.ElementType;
  isActive?: boolean;
  onClick?: () => void;
}

export default function VerticalMenuButton({ className = "", iconStyle = "", icon: Icon, isActive = false, onClick }
  : VerticalMenuButtonProps) {
  return (
    <button className={`w-[100%] group relative aspect-square rounded-[25%] flex flex-row items-center hover:bg-text/5 transition-bg duration-200
     justify-center ${className} ${isActive && "bg-accent/15!"}`} onClick={onClick}>
      {isActive && <div className="absolute left-0 w-[9%] h-[57%] rounded-tr-[30%] rounded-br-[40%] bg-accent"></div>}
      <Icon className={`w-[45%] h-[45%] group-hover:text-text/67 ${isActive ? "text-text/50!  " : "text-text/55"} ${iconStyle}`} />
    </button>
  );
}       