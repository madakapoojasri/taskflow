-- Run once. Lets the status column store IN_PROGRESS. Existing data is kept.
USE taskflow_db;
ALTER TABLE tasks MODIFY status VARCHAR(20) NOT NULL;
