import Lottie from "lottie-react";
import loadingAnimation from "@assets/Lottie/loading.json";

export default function FullScreenLoadingAnimation({ className = "", animationClassName = "" }) {
    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-primary-900 ${className}`}>
            <div className={`w-[16vw] h-[16vh] -translate-y-[8vh] ${animationClassName}`}>
                <Lottie animationData={loadingAnimation} loop={true} />
            </div>
        </div>
    );
}