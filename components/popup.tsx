"use client";
import { useState, useEffect } from "react";

export default function Popup() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const hasSeenPopup = localStorage.getItem("popupShown");

        if (!hasSeenPopup) {
            setOpen(true);
            localStorage.setItem("popupShown", "true");
        }
    }, []);

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999]">
            <div className="bg-white p-6 rounded-xl w-[90%] max-w-md shadow-lg text-center">
                <h2 className="text-4xl text-[#323232] font-bangers  mb-3">Join Our WhatsApp COMMUNITY</h2>
                <p className="mb-4 font-comicNeue text-2xl text-[#6E6E6E]">
                    for Exclusive Offers & Early Updates!
                </p>

                <button
                    onClick={() => setOpen(false)}
                    className="bg-black text-white px-4 py-2 rounded-lg"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
