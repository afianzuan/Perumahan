<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Backup Configuration
    |--------------------------------------------------------------------------
    |
    | This file contains the configuration for the backup system.
    |
    */

    'enabled' => env('BACKUP_ENABLED', true),

    /*
    |--------------------------------------------------------------------------
    | Backup Storage
    |--------------------------------------------------------------------------
    |
    | Here you may specify the disk where backups should be stored.
    |
    */

    'disk' => env('BACKUP_DISK', 'local'),

    /*
    |--------------------------------------------------------------------------
    | Backup Directory
    |--------------------------------------------------------------------------
    |
    | The directory where backups will be stored within the specified disk.
    |
    */

    'backup_directory' => env('BACKUP_DIRECTORY', 'backups'),

    /*
    |--------------------------------------------------------------------------
    | Database Backup
    |--------------------------------------------------------------------------
    |
    | Configuration for database backup.
    |
    */

    'database' => [
        'enabled' => env('BACKUP_DATABASE_ENABLED', true),
        'connection' => env('DB_CONNECTION', 'sqlite'),
        'compress' => env('BACKUP_DATABASE_COMPRESS', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Files Backup
    |--------------------------------------------------------------------------
    |
    | Configuration for files backup.
    |
    */

    'files' => [
        'enabled' => env('BACKUP_FILES_ENABLED', true),
        'directories' => [
            'storage/app/public', // User uploaded files
            'public/assets', // Public assets
            '.env', // Environment file
        ],
        'exclude' => [
            'storage/app/public/temp',
            'storage/logs',
            'storage/framework/cache',
            'storage/framework/sessions',
            'storage/framework/views',
        ],
        'compress' => env('BACKUP_FILES_COMPRESS', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Backup Retention
    |--------------------------------------------------------------------------
    |
    | How long should backups be kept.
    |
    */

    'retention' => [
        'keep_daily_backups_for_days' => env('BACKUP_KEEP_DAILY_FOR_DAYS', 7),
        'keep_weekly_backups_for_weeks' => env('BACKUP_KEEP_WEEKLY_FOR_WEEKS', 4),
        'keep_monthly_backups_for_months' => env('BACKUP_KEEP_MONTHLY_FOR_MONTHS', 6),
        'keep_yearly_backups_for_years' => env('BACKUP_KEEP_YEARLY_FOR_YEARS', 1),
    ],

    /*
    |--------------------------------------------------------------------------
    | Notification Settings
    |--------------------------------------------------------------------------
    |
    | Configuration for backup notifications.
    |
    */

    'notifications' => [
        'enabled' => env('BACKUP_NOTIFICATIONS_ENABLED', true),
        'mail' => [
            'enabled' => env('BACKUP_MAIL_NOTIFICATIONS_ENABLED', false),
            'to' => env('BACKUP_MAIL_TO', env('MAIL_FROM_ADDRESS')),
        ],
        'telegram' => [
            'enabled' => env('BACKUP_TELEGRAM_NOTIFICATIONS_ENABLED', false),
            'bot_token' => env('TELEGRAM_BOT_TOKEN'),
            'chat_id' => env('BACKUP_TELEGRAM_CHAT_ID'),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Backup Schedule
    |--------------------------------------------------------------------------
    |
    | When should automatic backups run.
    |
    */

    'schedule' => [
        'enabled' => env('BACKUP_SCHEDULE_ENABLED', true),
        'frequency' => env('BACKUP_SCHEDULE_FREQUENCY', 'daily'), // hourly, daily, weekly
        'time' => env('BACKUP_SCHEDULE_TIME', '02:00'), // For daily backups
    ],

    /*
    |--------------------------------------------------------------------------
    | Backup Verification
    |--------------------------------------------------------------------------
    |
    | Settings for backup verification.
    |
    */

    'verification' => [
        'enabled' => env('BACKUP_VERIFICATION_ENABLED', true),
        'check_file_integrity' => env('BACKUP_CHECK_FILE_INTEGRITY', true),
    ],

];
