CREATE TABLE `agentEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`source` varchar(80) NOT NULL,
	`eventType` varchar(100) NOT NULL,
	`entityType` varchar(80) NOT NULL,
	`entityRef` varchar(120) NOT NULL,
	`severity` enum('Info','Warning','Critical') NOT NULL DEFAULT 'Info',
	`status` enum('New','Acknowledged','Resolved') NOT NULL DEFAULT 'New',
	`title` varchar(200) NOT NULL,
	`summary` text NOT NULL,
	`details` text,
	`occurredAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agentEvents_id` PRIMARY KEY(`id`),
	CONSTRAINT `agent_events_entity_org_idx` UNIQUE(`organizationId`,`eventType`,`entityRef`)
);
--> statement-breakpoint
CREATE TABLE `agentNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`eventId` int,
	`channel` varchar(40) NOT NULL,
	`audience` varchar(120) NOT NULL,
	`title` varchar(200) NOT NULL,
	`content` text NOT NULL,
	`status` enum('Queued','Sent','Failed','Simulated') NOT NULL DEFAULT 'Queued',
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agentNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agentPolicies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`signal` varchar(80) NOT NULL,
	`threshold` int,
	`severity` enum('Info','Warning','Critical') NOT NULL DEFAULT 'Warning',
	`audience` varchar(120) NOT NULL,
	`channels` varchar(160) NOT NULL,
	`enabled` int NOT NULL DEFAULT 1,
	`cooldownMinutes` int NOT NULL DEFAULT 1440,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agentPolicies_id` PRIMARY KEY(`id`),
	CONSTRAINT `agent_policies_name_org_idx` UNIQUE(`organizationId`,`name`)
);
--> statement-breakpoint
CREATE TABLE `agentReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`reportType` varchar(80) NOT NULL,
	`title` varchar(200) NOT NULL,
	`summary` text NOT NULL,
	`findings` text NOT NULL,
	`recommendations` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `agentReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `agentRuns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`runType` varchar(80) NOT NULL,
	`status` enum('Running','Completed','Failed') NOT NULL DEFAULT 'Running',
	`recordsScanned` int NOT NULL DEFAULT 0,
	`findingsCount` int NOT NULL DEFAULT 0,
	`summary` text,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `agentRuns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portalConnections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` varchar(64) NOT NULL,
	`portalType` enum('Parent','Student','Accounts','Admin','Staff') NOT NULL,
	`displayName` varchar(160) NOT NULL,
	`baseUrl` varchar(500),
	`status` enum('Not connected','Needs credentials','Connected','Syncing','Error') NOT NULL DEFAULT 'Not connected',
	`authType` varchar(64) NOT NULL DEFAULT 'Protected secret',
	`lastSyncAt` timestamp,
	`lastError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portalConnections_id` PRIMARY KEY(`id`),
	CONSTRAINT `portal_connections_type_org_idx` UNIQUE(`organizationId`,`portalType`)
);
