import { Avatar as HeroUIAvatar } from '@heroui/react'

interface AvatarProps {
  name?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const getInitials = (fullName?: string | null): string => {
    if (!fullName) return '?'

    const parts = fullName.trim().split(/\s+/)
    if (parts.length === 1) {
      return parts[0].substring(0, 2).toUpperCase()
    }

    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
  }

  const initials = getInitials(name)

  return (
    <HeroUIAvatar
      name={initials}
      size={size}
      className={`ring-2 ring-white shadow-sm ${className}`}
      showFallback
      classNames={{
        base: 'bg-gradient-to-br from-indigo-500 to-purple-600',
        name: 'text-white font-bold text-sm tracking-wide',
      }}
    />
  )
}
