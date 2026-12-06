"use client"

import * as React from "react"
import { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react"
import { cn } from "@/lib/utils"

interface Tab {
  id: string
  label: string
}

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  tabs: readonly Tab[]
  /** controlled active tab id; when omitted the component tracks it itself */
  activeTab?: string
  onTabChange?: (tabId: string) => void
}

// useLayoutEffect warns during SSR; fall back to useEffect on the server
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ className, tabs, activeTab, onTabChange, ...props }, ref) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
    const [internalIndex, setInternalIndex] = useState(0)
    const [hoverStyle, setHoverStyle] = useState({})
    const [activeStyle, setActiveStyle] = useState({ left: "0px", width: "0px" })
    const tabRefs = useRef<(HTMLDivElement | null)[]>([])

    const controlledIndex = activeTab ? tabs.findIndex((t) => t.id === activeTab) : -1
    const activeIndex = controlledIndex >= 0 ? controlledIndex : internalIndex

    useEffect(() => {
      if (hoveredIndex !== null) {
        const hoveredElement = tabRefs.current[hoveredIndex]
        if (hoveredElement) {
          const { offsetLeft, offsetWidth } = hoveredElement
          setHoverStyle({
            left: `${offsetLeft}px`,
            width: `${offsetWidth}px`,
          })
        }
      }
    }, [hoveredIndex])

    const measureActive = useCallback(() => {
      const activeElement = tabRefs.current[activeIndex]
      if (activeElement) {
        const { offsetLeft, offsetWidth } = activeElement
        setActiveStyle({
          left: `${offsetLeft}px`,
          width: `${offsetWidth}px`,
        })
      }
    }, [activeIndex])

    useIsoLayoutEffect(() => {
      measureActive()
    }, [measureActive])

    // keep the underline aligned when fonts load or the layout resizes
    useEffect(() => {
      window.addEventListener("resize", measureActive)
      document.fonts?.ready.then(measureActive)
      return () => window.removeEventListener("resize", measureActive)
    }, [measureActive])

    const select = (index: number) => {
      setInternalIndex(index)
      onTabChange?.(tabs[index].id)
    }

    const onKeyDown = (e: React.KeyboardEvent, index: number) => {
      let next = index
      if (e.key === "ArrowRight") next = (index + 1) % tabs.length
      else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length
      else if (e.key === "Home") next = 0
      else if (e.key === "End") next = tabs.length - 1
      else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        select(index)
        return
      } else return
      e.preventDefault()
      tabRefs.current[next]?.focus()
      select(next)
    }

    return (
      <div
        ref={ref}
        className={cn("relative", className)}
        {...props}
      >
        <div className="relative">
          {/* Hover Highlight */}
          <div
            className="absolute h-[30px] transition-all duration-300 ease-out bg-[#0e0f1114] dark:bg-[#ffffff1a] rounded-[6px] flex items-center"
            style={{
              ...hoverStyle,
              opacity: hoveredIndex !== null ? 1 : 0,
            }}
          />

          {/* Active Indicator */}
          <div
            className="absolute bottom-[-6px] h-[2px] bg-[#0e0f11] dark:bg-white transition-all duration-300 ease-out"
            style={activeStyle}
          />

          {/* Tabs */}
          <div role="tablist" className="relative flex space-x-[6px] items-center">
            {tabs.map((tab, index) => (
              <div
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el
                }}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={index === activeIndex}
                aria-controls={`panel-${tab.id}`}
                tabIndex={index === activeIndex ? 0 : -1}
                className={cn(
                  "px-3 py-2 cursor-pointer transition-colors duration-300 h-[30px] rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  index === activeIndex
                    ? "text-[#0e0e10] dark:text-white"
                    : "text-[#0e0f1199] dark:text-[#ffffff99]"
                )}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => select(index)}
                onKeyDown={(e) => onKeyDown(e, index)}
              >
                <div className="text-sm font-medium leading-5 whitespace-nowrap flex items-center justify-center h-full">
                  {tab.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }
)
Tabs.displayName = "Tabs"

export { Tabs }
