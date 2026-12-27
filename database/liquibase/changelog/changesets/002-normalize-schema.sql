-- Normalize the Courses foreign key so it matches every other resource table.
-- In 001 `Courses.userid` was nullable with ON DELETE SET NULL, while Events,
-- Journals, Conferences, Books and Patents were NOT NULL with ON DELETE CASCADE.
-- The API always sets `userid` from the authenticated JWT, so a course with no
-- owner is never created intentionally; align the column with the others.
ALTER TABLE `Courses` DROP FOREIGN KEY `courses_userid_fk`;

-- Drop any orphaned rows (userid NULL or pointing at a missing user) before
-- enforcing the NOT NULL + CASCADE contract.
DELETE FROM `Courses`
  WHERE `userid` IS NULL
     OR `userid` NOT IN (SELECT `id` FROM `Users`);

ALTER TABLE `Courses` MODIFY `userid` INTEGER NOT NULL;

ALTER TABLE `Courses`
  ADD CONSTRAINT `courses_userid_fk` FOREIGN KEY (`userid`) REFERENCES `Users` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE;

-- Publication dates are only ever used as calendar dates (year grouping in the
-- dashboard, date-only inputs in the UI). Store them as DATE instead of DATETIME
-- so there is no misleading time component. MySQL truncates any existing time.
ALTER TABLE `Journals` MODIFY `publicationDate` DATE NOT NULL;
ALTER TABLE `Conferences` MODIFY `publicationDate` DATE NOT NULL;
ALTER TABLE `Books` MODIFY `publicationDate` DATE NOT NULL;
ALTER TABLE `Patents` MODIFY `publicationDate` DATE NOT NULL;
