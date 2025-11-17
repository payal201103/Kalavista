"use client"
import * as React from "react"
import * as SwitchPr from "@radix-ui/react-switch"

export function Switch({ ...props }) {
  return (
    <SwitchPr.Root
      className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-300 data-[state=checked]:bg-[#323232] transition-colors"
      {...props}
    >
      <SwitchPr.Thumb
        className="block h-5 w-5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5 translate-x-1"
      />
    </SwitchPr.Root>
  )
}
