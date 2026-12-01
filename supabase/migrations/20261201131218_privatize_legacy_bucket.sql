-- SIRTRUX V2.4 storage security hardening
-- Disable public access to the legacy storage bucket.

UPDATE storage.buckets
SET public = false
WHERE id = 'portfolio-approved';