'use client'
import { Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useSidebar } from "@/app/(vendor)/context/SidebarContext";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropDown from "./ProfileDropDown";

interface Props {
  pageTitle: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
}

export default function Header({
  pageTitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
}: Props) {
  const { toggleSidebar } = useSidebar();
  return (
    <header className="top-0 z-40 sticky bg-white shadow-sm px-4 md:px-6 py-4 w-full">
      <div className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 flex-1 truncate font-semibold text-[18px] md:text-[20px] text-[var(--heading-color)]">
          {pageTitle}
        </h1>
        <div className="flex flex-row-reverse items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Open navigation menu"
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
          <div className="shadow-sm rounded-full">
            <ProfileDropDown />
          </div>
          <div className="shadow-sm rounded-full">
            <NotificationDropdown />
          </div>
        </div>
      </div>
      {onSearchChange && (
        <div className="relative mt-3 w-full">
          <Input
            type="search"
            aria-label={searchPlaceholder}
            value={searchValue ?? ""}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="pr-10"
          />
          <Search
            aria-hidden="true"
            className="top-1/2 right-3 absolute h-4 w-4 -translate-y-1/2 text-gray-400"
          />
        </div>
      )}
    </header>
  );
}
