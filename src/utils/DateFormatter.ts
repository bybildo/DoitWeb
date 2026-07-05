import dayjs from 'dayjs';
import 'dayjs/locale/uk';
import 'dayjs/locale/en';
import relativeTime from 'dayjs/plugin/relativeTime';
import calendar from 'dayjs/plugin/calendar';
import type { TFunction } from 'i18next';

dayjs.extend(relativeTime);
dayjs.extend(calendar);

dayjs.locale('uk');

export class DateFormatter {
    // Повертає абсолютну дату (напр. "19 квітня 2026")
    static toAbsolute(dateString: string | Date | null | undefined): string {
        if (!dateString) return '';
        return dayjs(dateString).format('D MMMM YYYY');
    }

    // Повертає відносний час (напр. "через 13 днів", "2 години тому")
    static toRelative(dateString: string | Date | null | undefined): string {
        if (!dateString) return '';
        return dayjs(dateString).fromNow();
    }

    // Найближчий формат
    static toNearest(dateString: string | Date | null | undefined): string {
        if (!dateString) return '';

        const date = dayjs(dateString);
        const now = dayjs();

        if (date.isSame(now, 'day')) {
            return date.calendar();
        }

        const diffInDays = Math.abs(date.diff(now, 'day'));
        if (diffInDays < 7) {
            return date.fromNow();
        }

        if (date.isSame(now, 'year')) {
            return date.format('D MMMM');
        }

        return date.format('D MMMM YY');
    }

    // Глобальна зміна мови (викликається при зміні мови в i18next)
    static setLocale(langCode: string): void {
        const cleanLang = langCode.split('-')[0];
        dayjs.locale(cleanLang);
    }
}