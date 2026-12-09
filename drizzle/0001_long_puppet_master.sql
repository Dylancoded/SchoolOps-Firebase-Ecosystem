CREATE TABLE `attendanceRecords` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`studentId` int NOT NULL,
	`classId` int NOT NULL,
	`date` timestamp NOT NULL,
	`status` enum('Present','Absent','Late','Excused') NOT NULL,
	`note` text,
	`markedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `attendanceRecords_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `auditEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`actorId` int,
	`action` varchar(160) NOT NULL,
	`scope` varchar(80) NOT NULL,
	`detail` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `classes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`code` varchar(32) NOT NULL,
	`name` varchar(160) NOT NULL,
	`teacherName` varchar(160) NOT NULL,
	`room` varchar(32) NOT NULL,
	`scheduleLabel` varchar(120) NOT NULL,
	`enrolled` int NOT NULL DEFAULT 0,
	`curriculumNote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `classes_id` PRIMARY KEY(`id`),
	CONSTRAINT `classes_code_org_idx` UNIQUE(`organizationId`,`code`)
);
--> statement-breakpoint
CREATE TABLE `gradeEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`studentId` int NOT NULL,
	`classId` int NOT NULL,
	`assessment` varchar(160) NOT NULL,
	`score` int NOT NULL,
	`maxScore` int NOT NULL,
	`term` varchar(64) NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `gradeEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`studentId` int NOT NULL,
	`invoiceNo` varchar(32) NOT NULL,
	`description` varchar(160) NOT NULL,
	`amountCents` int NOT NULL,
	`status` enum('Paid','Due','Overdue') NOT NULL,
	`dueDate` timestamp NOT NULL,
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organizationSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`schoolName` varchar(160) NOT NULL,
	`academicYear` varchar(32) NOT NULL,
	`term` varchar(64) NOT NULL,
	`gradingScale` varchar(120) NOT NULL,
	`timezone` varchar(64) NOT NULL,
	`customInstructions` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizationSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `organizationSettings_organizationId_unique` UNIQUE(`organizationId`)
);
--> statement-breakpoint
CREATE TABLE `scheduleEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`day` varchar(16) NOT NULL,
	`startTime` varchar(16) NOT NULL,
	`endTime` varchar(16) NOT NULL,
	`title` varchar(160) NOT NULL,
	`room` varchar(32) NOT NULL,
	`audience` varchar(80) NOT NULL,
	CONSTRAINT `scheduleEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`admissionNo` varchar(32) NOT NULL,
	`fullName` varchar(160) NOT NULL,
	`gradeLevel` varchar(32) NOT NULL,
	`section` varchar(32) NOT NULL,
	`guardianName` varchar(160),
	`guardianEmail` varchar(320),
	`status` enum('Active','Alumni','On leave') NOT NULL DEFAULT 'Active',
	`attendanceRate` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `students_id` PRIMARY KEY(`id`),
	CONSTRAINT `students_admission_org_idx` UNIQUE(`organizationId`,`admissionNo`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `organizationId` varchar(64) DEFAULT 'demo-academy' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `schoolRole` enum('Admin','Teacher','Student','Parent') DEFAULT 'Student' NOT NULL;