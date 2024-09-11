-- CreateTable
CREATE TABLE `User` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(50) NOT NULL,
    `firstname` VARCHAR(191) NOT NULL,
    `lastname` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING_EMAIL', 'VALIDATED_EMAIL', 'COMPLETED_PROFILE') NOT NULL,
    `avatar` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(100) NULL,
    `zip` INTEGER NULL,
    `latitude` FLOAT NULL,
    `longitude` FLOAT NULL,
    `birthdate` DATE NOT NULL,
    `phone` VARCHAR(50) NOT NULL,
    `role` ENUM('ORGANIZER', 'MEMBER', 'ADMIN', 'VOLUNTEER') NOT NULL DEFAULT 'VOLUNTEER',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `skill` ENUM('CLEAN_SURFACES', 'SORT_WASTE', 'KNOW_HS_RULES', 'MON_PEOPLE_PLCS', 'CHECK_PEOPLE', 'INTERV_INC_ALERT_ES', 'WELCOME_PUBLIC', 'PROC_CTRL_PAY', 'LANG_SPEAKER', 'COLLECT_MONEY', 'PREP_SERV_BEV', 'EFFICIENCY', 'SERVE_TABLE', 'SERVE_COUNTER', 'PREP_DISHES', 'TAKE_ORDERS', 'KNOW_HGN_RULES', 'CARRY_LOADS', 'USE_TOOLS', 'KNOW_SAFETY_RULES', 'NONE') NOT NULL DEFAULT 'NONE',
    `task_id` INTEGER NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Event` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(100) NOT NULL,
    `participants_max` INTEGER NOT NULL,
    `status` ENUM('COMING_SOON', 'IN_PROGRESS', 'FINISHED') NOT NULL DEFAULT 'COMING_SOON',
    `start` DATE NOT NULL,
    `end` DATE NOT NULL,
    `poster` VARCHAR(191) NULL,
    `address` VARCHAR(191) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `zip` INTEGER NOT NULL,
    `latitude` FLOAT NULL,
    `longitude` FLOAT NULL,
    `association_id` INTEGER NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Task` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` ENUM('CLEANING', 'SECURITY', 'TICKETING', 'RESTAURANT', 'BAR', 'INSTALLATION') NOT NULL,
    `description` VARCHAR(100) NOT NULL DEFAULT '',
    `event_id` INTEGER NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `skills` ENUM('CLEAN_SURFACES', 'SORT_WASTE', 'KNOW_HS_RULES', 'MON_PEOPLE_PLCS', 'CHECK_PEOPLE', 'INTERV_INC_ALERT_ES', 'WELCOME_PUBLIC', 'PROC_CTRL_PAY', 'LANG_SPEAKER', 'COLLECT_MONEY', 'PREP_SERV_BEV', 'EFFICIENCY', 'SERVE_TABLE', 'SERVE_COUNTER', 'PREP_DISHES', 'TAKE_ORDERS', 'KNOW_HGN_RULES', 'CARRY_LOADS', 'USE_TOOLS', 'KNOW_SAFETY_RULES', 'NONE') NOT NULL DEFAULT 'NONE',

    UNIQUE INDEX `Task_name_event_id_key`(`name`, `event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Association` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `siren` INTEGER NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(100) NULL,
    `zip` INTEGER NULL,
    `latitude` FLOAT NULL,
    `longitude` FLOAT NULL,
    `phone` VARCHAR(50) NULL,
    `status` ENUM('VALIDATED', 'REFUSED', 'PENDING') NOT NULL DEFAULT 'PENDING',
    `logo` VARCHAR(191) NOT NULL,
    `type` ENUM('SPORTS', 'CULTURE', 'NONE') NOT NULL DEFAULT 'NONE',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Association_name_key`(`name`),
    UNIQUE INDEX `Association_siren_key`(`siren`),
    UNIQUE INDEX `Association_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notification` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` ENUM('EVENT', 'TASK', 'MESSAGE', 'NONE') NOT NULL DEFAULT 'NONE',
    `status` ENUM('PENDING', 'VALIDATED', 'REFUSED') NOT NULL DEFAULT 'PENDING',
    `content` VARCHAR(100) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `relation_id` INTEGER NOT NULL,
    `relation_type` ENUM('TASK', 'EVENT') NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserHasAssociation` (
    `user_id` INTEGER NOT NULL,
    `association_id` INTEGER NOT NULL,
    `role` ENUM('ORGANIZER', 'MEMBER', 'ADMIN', 'VOLUNTEER') NOT NULL DEFAULT 'MEMBER',
    `status` ENUM('ACCEPTED', 'REFUSED', 'IN_PROGRESS') NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`user_id`, `association_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserHasTask` (
    `user_id` INTEGER NOT NULL,
    `task_id` INTEGER NOT NULL,
    `status` ENUM('COMING_SOON', 'IN_PROGRESS', 'FINISHED') NOT NULL,
    `medal` ENUM('GOLD', 'SILVER', 'COPPER', 'NONE') NOT NULL DEFAULT 'NONE',

    PRIMARY KEY (`user_id`, `task_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserEvent` (
    `user_id` INTEGER NOT NULL,
    `event_id` INTEGER NOT NULL,
    `status` ENUM('COMING_SOON', 'IN_PROGRESS', 'FINISHED') NOT NULL,
    `role` ENUM('ORGANIZER', 'MEMBER', 'ADMIN', 'VOLUNTEER') NULL DEFAULT 'VOLUNTEER',
    `participation_validation` BOOLEAN NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`user_id`, `event_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `Task`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Event` ADD CONSTRAINT `Event_association_id_fkey` FOREIGN KEY (`association_id`) REFERENCES `Association`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Task` ADD CONSTRAINT `Task_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Notification` ADD CONSTRAINT `Notification_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserHasAssociation` ADD CONSTRAINT `UserHasAssociation_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserHasAssociation` ADD CONSTRAINT `UserHasAssociation_association_id_fkey` FOREIGN KEY (`association_id`) REFERENCES `Association`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserHasTask` ADD CONSTRAINT `UserHasTask_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserHasTask` ADD CONSTRAINT `UserHasTask_task_id_fkey` FOREIGN KEY (`task_id`) REFERENCES `Task`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserEvent` ADD CONSTRAINT `UserEvent_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserEvent` ADD CONSTRAINT `UserEvent_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `Event`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
