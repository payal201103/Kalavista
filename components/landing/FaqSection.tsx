"use client";
import React from "react";
import { ChevronUp, ChevronDown } from "lucide-react";

export default function FaqSection() {
    const faqs = [
        {
            question: "What is your return policy?",
            answer: "You can return any item within 30 days of purchase."
        },
        {
            question: "What is your return policy?",
            answer: "You can return any item within 30 days of purchase."
        },
        {
            question: "What is your return policy?",
            answer: "You can return any item within 30 days of purchase."
        },
        {
            question: "Do you offer international shipping?",
            answer: "Yes, we ship to most countries worldwide."
        },
        {
            question: "How can I track my order?",
            answer: "Once your order is shipped, we will send you a tracking number via email."
        }
    ];

    return (
        <div className="container mx-auto px-4 sm:px-6 border mb-12 rounded-xl lg:px-8 py-12 
                        flex flex-col items-center justify-center lg:flex-row gap-10 lg:gap-20">

            {/* Left Text */}
            <div className="lg:w-1/2">
                <h2 className="text-4xl font-bangers text-[#323232] mb-4">FAQ</h2>
                <p className="text-[#6E6E6E] text-sm font-comicNeue">
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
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
