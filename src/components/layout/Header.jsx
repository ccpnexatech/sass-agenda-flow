import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, Sun, Moon } from 'lucide-react'
import { useUser, useTheme } from '../../hooks/useStore'
import { MobileNav } from './Sidebar'
import { Button } from '../ui/button'
import { Avatar, AvatarFallback } from '../ui/avatar'
import { getInitials } from '../../lib/utils'

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function Header() {
  const { user } = useUser()
  const { theme, toggleTheme } = useTheme()
  const today = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })
  const firstName = user.name.split(' ')[0]

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 backdrop-blur-sm px-4 lg:px-6">
      <MobileNav />

      <div className="flex-1 min-w-0">
        <h1 className="text-sm font-semibold truncate">
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-xs text-muted-foreground capitalize hidden sm:block">{today}</p>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="h-8 w-8">
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
        </Button>
        <Avatar className="h-8 w-8 cursor-pointer">
          <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
