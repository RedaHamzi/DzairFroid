import React from 'react'
import { useTranslation } from 'react-i18next'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const { t } = useTranslation()

  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 select-none btn-click'

  const variants = {
    primary: 'bg-blue-600 text-white focus:ring-blue-500 active:bg-blue-700',
    secondary: 'bg-gray-600 text-white focus:ring-gray-500 active:bg-gray-700',
    danger: 'bg-red-600 text-white focus:ring-red-500 active:bg-red-700',
    ghost: 'bg-transparent text-gray-700 focus:ring-gray-300 active:bg-gray-100',
    outline: 'bg-transparent border-2 border-blue-600 text-blue-600 focus:ring-blue-500 active:bg-blue-50'
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-7 py-3.5 text-lg'
  }

  // Desktop hover effects only
  const hoverStyles = {
    primary: 'md:hover:bg-blue-700 md:hover:shadow-lg md:hover:-translate-y-0.5',
    secondary: 'md:hover:bg-gray-700 md:hover:shadow-lg',
    danger: 'md:hover:bg-red-700 md:hover:shadow-lg',
    ghost: 'md:hover:bg-gray-100',
    outline: 'md:hover:bg-blue-50 md:hover:shadow-md'
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${hoverStyles[variant]} ${
        disabled || loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          {t('common.loading')}
        </>
      ) : children}
    </button>
  )
}
