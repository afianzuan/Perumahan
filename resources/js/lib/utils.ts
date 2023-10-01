import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatPhone(input: string): string {
    let value = input.trim();

    if (value.startsWith('+62')) {
        value = '08' + value.substring(3).replace(/\D/g, '');
    } else {
        value = value.replace(/\D/g, '');

        if (value.startsWith('62')) {
            value = '08' + value.substring(2);
        } else if (value.startsWith('08')) {
            if (value.length < 3) return '';
        } else if (value.startsWith('8')) {
            value = '0' + value;
        } else if (value.length > 0 && !value.startsWith('0')) {
            value = '08' + value;
        } else if (value.startsWith('0') && !value.startsWith('08')) {
            value = '08' + value.substring(1);
        }
    }

    return value.slice(0, 15);
}

export function formatCurrency(amount: number | string): string {
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numericAmount)) {
        return 'Rp 0';
    }

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(numericAmount);
}

export function formatNumber(amount: number | string): string {
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numericAmount)) {
        return '0';
    }

    return new Intl.NumberFormat('id-ID').format(numericAmount);
}
