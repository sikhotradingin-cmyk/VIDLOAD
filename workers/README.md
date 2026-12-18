# Worker boundary reserved for Part 2

No queue daemon or upload processor is implemented in Part 1. FFmpeg currently receives only generated color/sine sources. Do not accept user uploads or remote URLs into this binary.

Part 2 should run a current patched FFmpeg build in an isolated process/container: no network, dedicated unprivileged UID, private temporary directory, file/CPU/RAM/time quotas, codec/protocol allowlists, argument arrays (no shell), abort cleanup, and scheduled orphan removal. Pass a validated local input path plus a job ID, never a user-constructed command. Verify MIME and probe output before publishing a short-lived object. Python is optional; use Node orchestration until a real processing need justifies another runtime.
