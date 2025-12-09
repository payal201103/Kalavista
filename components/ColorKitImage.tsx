"use client";

import { useEffect, useState } from "react";
import { getColorKitPop } from "@/lib/shopify/colorKit";

export default function ColorKitPopup() {
    const [data, setData] = useState<any[]>([]);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        async function load() {
            const result = await getColorKitPop();
            setData(result);
        }
        load();
        setOpen(true);
    }, []);

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] px-4">
            <div className="bg-white rounded-xl shadow-xl relative w-full max-w-md p-4">

                {/* Close Button */}
                <button
                    onClick={() => setOpen(false)}
                    className="absolute right-3 top-3 text-gray-600 hover:text-black text-2xl"
                >
                    ×
                </button>

                {data.length > 0 && (
                    <img
                        src={data[0].image}
                        alt={data[0].alt}
                        className="
                            w-full
                            h-auto
                            max-h-[70vh]
                            object-contain
                            rounded-lg
                        "
                    />
                )}
            </div>
        </div>
    );
}
