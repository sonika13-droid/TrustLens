# Moving the three ZIPs to GitHub Releases

Checked 17 December 2026. No tracked project file links to these filenames. The root ignore rule excludes all three. Local Git history showed no ZIP commits. External links and messages were not checked.

1. Keep the local originals. The original archives contained an older offline HTML file. Check the rebuilt local copies against the approved revision before distribution. Include src/pdf and its license in extension packages.
2. Inspect the copies. TrustLens-Community.zip is the community handout. TrustLens-Documents.zip and TrustLens-Review-II.zip include the college diary. Keep those restricted unless cleared for disclosure. Anyone with repository read access can see a published release. Separate the audience if needed.
3. Test each extracted copy offline and run Get-FileHash -Algorithm SHA256 on each ZIP. Record the filenames, sizes and hashes.
4. After approval to upload, open [TrustLens Releases](https://github.com/sonika13-droid/TrustLens/releases), choose **Draft a new release**, select a new version tag and target the exact tested commit. Attach only approved copies. Include checksums and limitations, then save a draft.
5. Verify the draft attachments and audience. Publish only once approved. Copy each release asset link into the handout or distribution message and verify access as an intended reader. Private releases require repository access. Keep Git history intact.

[GitHub release instructions](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
