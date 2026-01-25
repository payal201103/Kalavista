"use client";
import React from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function FaqSection() {
    const faqs = [
        {
            question: "What is your return policy?",
            answer: "We do not offer returns. We only provide exchange if the product is received damaged."
        },
        {
            question: "What is your return policy?",
            answer: "Exchange is available only for damaged products. The product must be unused and in original packaging."
        },
        {
            question: "IS OPENING / UNBOXING VIDEO REQUIRED FOR EXCHANGE?",
            answer: "Yes. An opening/unboxing video is mandatory to raise a damage exchange request."
        },
        {
            question: "WHAT IF I DON’T HAVE AN OPENING VIDEO?",
            answer: "Without an opening video, we won’t be able to verify the issue and exchange requests may not be accepted."
        },
        {
            question: "HOW CAN I REQUEST AN EXCHANGE?",
            answer: "Contact us with your order details, photos of the product, and the opening video. Our team will assist you with the next steps."
        }
    ];

    return (
        <div className="mx-4 md:mx-6 lg:container lg:mx-auto px-4 md:px-6 border mb-12 rounded-xl lg:px-8 py-12 
                        flex flex-col items-center justify-center lg:flex-row gap-10 lg:gap-20">

            {/* Left Text */}
            <div className="lg:w-1/2">
                <h2 className="text-4xl font-bangers text-[#B50141] mb-4">FAQ</h2>
                <p className="text-[#6E6E6E] text-sm font-comicNeue">
                    Find quick answers to the questions we get most often.
                </p>
            </div>

            {/* FAQ List */}
            <div className="lg:w-1/2 max-w-2xl">
                {faqs.map((faq, index) => (
                    <FaqItem
                        key={index}
                        question={faq.question}
                        answer={faq.answer}
                    />
                ))}
            </div>
        </div>
    );
}

type FaqItemProps = {
    question: string;
    answer: string;
};

function FaqItem({ question, answer }: FaqItemProps) {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="mb-4 border-b border-gray-300 pb-4">
            <button
                className="w-full text-left flex justify-between items-center"
                onClick={() => setIsOpen(!isOpen)}
            >
                <h3 className="text-xl font-normal text-[#323232] font-bangers">{question}</h3>

                {/* Fixed Icons */}
                <span>
                    {isOpen ? (
                        <ChevronUp size={22} className="text-[#323232]" />
                    ) : (
                        <ChevronDown size={22} className="text-[#323232]" />
                    )}
                </span>
            </button>

            {isOpen && (
                <p className="mt-2 text-sm text-[#626262] font-comicNeue">
                    {answer}
                </p>
            )}
        </div>
    );
}
