# File Uploads — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — allowlists, content-type and signature checks, renaming, size limits, storage separation, malware scanning, CDR, authorization.
- [OWASP: Unrestricted File Upload](https://community.owasp.org/vulnerabilities/Unrestricted_File_Upload) — risks (web shells, XSS, parser exploits, overwrite, DoS) and mitigations including attachment disposition and nosniff.
- [AWS S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) — bearer-token nature, expiry limits by credential type, checksums, signature-age policy, audit and log caution.
- [AWS S3: Uploading objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html) — PUT upload, signed content type, overwrite behaviour.
- [AWS S3 API: Browser-based POST (SigV4) policy conditions](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOST.html) — `content-length-range`, `starts-with`, expiration; the fetched page was a landing page, so the exact condition syntax should be confirmed against the current POST policy page.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — digitization of prontuários (Arts. 2-3), 20-year minimum retention (Art. 6), evidentiary value (Art. 5).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — health data as sensitive data (Art. 5 II), Art. 11, security measures (Art. 46), deletion (Art. 16).
