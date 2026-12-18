import React, { memo } from "react";

interface PresetButtonProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Reusable time preset button with a 48px mobile touch target.
 */
export const PresetButton = memo(
  React.forwardRef<HTMLButtonElement, PresetButtonProps>(
    ({ icon, label, isActive, onClick, ariaLabel }, ref) => {
      return (
        <button
          ref={ref}
          onClick={onClick}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 sm:px-3 sm:py-2 text-xs font-medium border transition-all duration-200 cursor-pointer min-h-12 sm:min-h-10 ${
            isActive
              ? "text-[#0F1011] bg-[#DDE5E0] border-[#DDE5E0] font-semibold"
              : "text-[#ECEDEE]/85 bg-[#171B19] hover:bg-[#202622] border-[#3A423D] hover:text-white"
          }`}
          aria-label={ariaLabel}
          aria-pressed={isActive}
        >
          {icon}
          <span>{label}</span>
        </button>
      );
    }
  )
);

PresetButton.displayName = "PresetButton";
