import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

export function TopbarUserDropdown() {
    const { auth } = usePage<SharedData>().props;
    const getInitials = useInitials();

    // Gunakan photo user jika ada, jika tidak gunakan avatar default
    const avatarSrc = auth.user.photo ? `/storage/${auth.user.photo}` : auth.user.avatar;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 w-10 rounded-full p-0">
                    <Avatar className="h-8 w-8 overflow-hidden rounded-full">
                        <AvatarImage src={avatarSrc} alt={auth.user.name} />
                        <AvatarFallback className="rounded-full bg-primary text-primary-foreground text-sm">
                            {getInitials(auth.user.name)}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-56 rounded-lg"
                align="end"
                side="bottom"
            >
                <UserMenuContent user={auth.user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
