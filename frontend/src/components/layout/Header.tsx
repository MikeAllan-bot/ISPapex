import React, { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'

interface HeaderProps {
  onMenuClick: () => void
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuthStore()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setIsDropdownOpen(false)
  }

  return (
    <div className="relative z-10 flex-shrink-0 flex h-16 bg-white dark:bg-slate-900 shadow">
      {/* Mobile menu button */}
      <button
        type="button"
        className="px-4 text-[#2F3A5F] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#7C8CF8] lg:hidden hover:text-[#1F2A48] dark:hover:text-white"
        onClick={onMenuClick}
      >
        <span className="sr-only">Open sidebar</span>
        <svg
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h7"
          />
        </svg>
      </button>

      <div className="flex-1 px-4 flex justify-between">
        {/* Left side - Search or breadcrumbs could go here */}
        <div className="flex-1 flex items-center">
          <h1 className="text-lg font-semibold text-[#2F3A5F] dark:text-white lg:hidden">
            ISP Management
          </h1>
        </div>

        {/* Right side - Theme toggle + User menu */}
        <div className="ml-4 flex items-center md:ml-6">
          {/* Theme toggle */}
          <button
            type="button"
            className="mr-3 px-3 py-1 rounded-full text-xs border border-[#E3EAF2] dark:border-slate-700 text-[#2F3A5F] dark:text-slate-200 hover:bg-[#F0F4F8] dark:hover:bg-slate-800"
            onClick={() => {
              const root = document.documentElement
              root.classList.toggle('dark')
              try {
                localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light')
              } catch {}
            }}
          >
            Toggle Theme
          </button>
          {/* Notifications button */}
          <button
            type="button"
            className="bg-transparent p-1 rounded-full text-[#2F3A5F] dark:text-slate-200 hover:text-[#1F2A48] dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#7C8CF8]"
          >
            <span className="sr-only">View notifications</span>
            <svg
              className="h-6 w-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </button>

          {/* Profile dropdown */}
          <div className="ml-3 relative" ref={dropdownRef}>
            <div>
              <button
                type="button"
                className="max-w-xs bg-slate-800 flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span className="sr-only">Open user menu</span>
              <div className="h-8 w-8 rounded-full bg-[#7C8CF8] flex items-center justify-center">
                <span className="text-sm font-medium text-white">
                    {user?.firstName?.[0] || user?.username?.[0] || 'A'}
                  </span>
                </div>
              <span className="ml-3 text-[#2F3A5F] dark:text-slate-200 text-sm font-medium lg:block">
                  <span className="sr-only">Open user menu for </span>
                  {user?.firstName ? `${user.firstName} ${user.lastName}` : user?.username}
                </span>
                <svg
                  className="ml-2 h-5 w-5 text-gray-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Dropdown menu */}
            {isDropdownOpen && (
              <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white dark:bg-slate-800 ring-1 ring-black/5 focus:outline-none">
                <div className="px-4 py-2 text-sm text-[#2F3A5F] dark:text-slate-200 border-b border-[#E3EAF2] dark:border-slate-700">
                  <p className="font-medium text-[#1F2A48] dark:text-white">{user?.firstName ? `${user.firstName} ${user.lastName}` : user?.username}</p>
                  <p className="text-[#6B7280] dark:text-slate-300">{user?.email}</p>
                  <p className="text-xs text-[#94A3B8] dark:text-slate-400 capitalize">{user?.role} User</p>
                </div>
                
                <a
                  href="/settings"
                  className="block px-4 py-2 text-sm text-[#2F3A5F] dark:text-slate-200 hover:bg-[#F0F4F8] dark:hover:bg-slate-700 hover:text-[#1F2A48] dark:hover:text-white"
                  onClick={(e) => {
                    e.preventDefault()
                    window.location.href = '/settings'
                    setIsDropdownOpen(false)
                  }}
                >
                  Your Profile
                </a>
                
                <a
                  href="/settings"
                  className="block px-4 py-2 text-sm text-[#2F3A5F] dark:text-slate-200 hover:bg-[#F0F4F8] dark:hover:bg-slate-700 hover:text-[#1F2A48] dark:hover:text-white"
                  onClick={(e) => {
                    e.preventDefault()
                    window.location.href = '/settings'
                    setIsDropdownOpen(false)
                  }}
                >
                  Settings
                </a>
                
                <button
                  type="button"
                  className="block w-full text-left px-4 py-2 text-sm text-[#2F3A5F] dark:text-slate-200 hover:bg-[#F0F4F8] dark:hover:bg-slate-700 hover:text-[#1F2A48] dark:hover:text-white"
                  onClick={handleLogout}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header 