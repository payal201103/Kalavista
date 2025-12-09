"use client";
import { useState, useEffect } from "react";
import CommunityImages from "./CommunityImage";
import { X } from "lucide-react";

export default function Popup() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setOpen(true);
        }, 200);

        return () => {
            clearTimeout(timer);
        };
    }, []);

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] backdrop-blur-sm">
            <div className="relative bg-white p-6 rounded-xl max-w-md shadow-lg text-center animate-fadeIn">
                <button
                    onClick={() => {
                        setOpen(false);
                    }}
                    className="absolute top-3 right-3 text-black hover:text-gray-600 transition"
                    aria-label="Close popup"
                >
                    <X size={26} />
                </button>

                <h2 className="text-xl md:text-2xl lg:text-4xl text-[#B50141] font-bangers my-4">
                    Join Our WhatsApp COMMUNITY
                </h2>

                <div className="mb-4">
                    <CommunityImages />
                </div>
            </div>
        </div>
    );
}